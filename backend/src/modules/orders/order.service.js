import mongoose from 'mongoose';
import { Product } from '../products/product.model.js';
import { Customer } from '../customers/customer.model.js';
import { Order } from './order.model.js';
import {
  InventoryMovement,
  INVENTORY_MOVEMENT_SOURCES,
  INVENTORY_MOVEMENT_TYPES
} from '../inventory/inventory.model.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

/**
 * ADR-004: MongoDB standalone (pas de Replica Set local) ne supporte pas les sessions de transaction.
 * Stratégie: opérations atomiques conditionnelles ($inc + $gte) en séquence.
 * Sur un Replica Set (production), passer useTransactions: true dans les options pour activer ACID complet.
 */
const USE_TRANSACTIONS = false; // Passer à true en production avec Replica Set

export const createOrder = async (shopId, data, performedBy) => {
  // 1. Recharger TOUS les produits depuis la base (jamais depuis le frontend)
  const productIds = [...new Set(data.items.map((item) => item.productId))];
  const dbProducts = await Product.find({ _id: { $in: productIds }, shop: shopId });

  if (dbProducts.length !== productIds.length) {
    const foundIds = dbProducts.map((p) => p._id.toString());
    const missing = productIds.find((id) => !foundIds.includes(id));
    throw AppError.notFound(
      `Produit introuvable dans votre boutique (id: ${missing}).`,
      ErrorCodes.NOT_FOUND
    );
  }

  const productMap = new Map(dbProducts.map((p) => [p._id.toString(), p]));

  // 2. Construire les items avec snapshot + pré-validation
  const orderItems = [];

  for (const item of data.items) {
    const product = productMap.get(item.productId);

    if (!product.isAvailable) {
      throw AppError.badRequest(
        `Le produit "${product.name}" n'est pas disponible à la vente.`,
        ErrorCodes.CONFLICT
      );
    }

    const unitPrice = product.promoPrice ?? product.price;
    const subtotal = unitPrice * item.quantity;

    orderItems.push({
      productId: product._id,
      productName: product.name,
      unitPrice,
      purchasePriceSnapshot: product.purchasePrice,
      quantity: item.quantity,
      subtotal
    });

  }

  // 3. Calculs financiers côté serveur
  const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
  const discount = data.discount ?? 0;
  const total = Math.max(0, subtotal - discount);
  const totalCost = orderItems.reduce(
    (sum, i) => sum + i.purchasePriceSnapshot * i.quantity,
    0
  );
  const profit = total - totalCost;

  // 4. Validation du mode de paiement
  let amountPaid = data.amountPaid ?? 0;
  let paymentStatus = data.paymentStatus ?? 'paid';

  if (paymentStatus === 'paid') amountPaid = total;
  if (paymentStatus === 'credit') amountPaid = 0;
  const debtAmount = Math.max(0, total - amountPaid);

  // 5. Résolution du client
  let customerId = data.customerId || null;
  let customerSnapshot = { name: 'Client anonyme', phone: '' };

  if (customerId) {
    const customer = await Customer.findOne({ _id: customerId, shop: shopId });
    if (!customer) throw AppError.notFound('Client introuvable.');
    customerSnapshot = { name: customer.name, phone: customer.phone || '' };
  } else if (data.customerName?.trim()) {
    customerSnapshot = {
      name: data.customerName.trim(),
      phone: data.customerPhone?.trim() || ''
    };
  }

  // 6. Créer la commande : le stock reste inchangé jusqu'à la sortie confirmée.
  const order = await Order.create({
    shop: shopId,
    customer: customerId,
    customerSnapshot,
    items: orderItems,
    subtotal,
    discount,
    total,
    totalCost,
    profit,
    status: 'pending',
    fulfillmentStatus: 'ordered',
    source: data.source ?? 'pos',
    paymentStatus,
    amountPaid,
    debtAmount,
    notes: data.notes ?? ''
  });

  return order.toDTO();
};

export const prepareOrder = async (shopId, orderId, items) => {
  const order = await Order.findOne({ _id: orderId, shop: shopId });
  if (!order) throw AppError.notFound('Commande introuvable.');
  if (order.fulfillmentStatus === 'fulfilled') {
    throw AppError.conflict('Cette commande est déjà sortie du stock.');
  }
  if (order.status === 'cancelled') throw AppError.conflict('Cette commande est annulée.');

  const requested = new Map(order.items.map((item) => [item.productId.toString(), item]));
  for (const prepared of items) {
    const item = requested.get(prepared.productId);
    if (!item) throw AppError.badRequest('Le produit préparé ne fait pas partie de la commande.');
    if (prepared.quantity > item.quantity) {
      throw AppError.badRequest(`La quantité préparée dépasse la quantité demandée pour ${item.productName}.`);
    }
    item.preparedQuantity = prepared.quantity;
  }

  const allPrepared = order.items.every((item) => item.preparedQuantity === item.quantity);
  order.fulfillmentStatus = allPrepared ? 'ready' : 'preparing';
  await order.save();
  return order.toDTO();
};

export const confirmOrderExit = async (shopId, orderId, performedBy) => {
  const order = await Order.findOne({ _id: orderId, shop: shopId });
  if (!order) throw AppError.notFound('Commande introuvable.');
  if (order.fulfillmentStatus === 'fulfilled') return order.toDTO();
  if (!order.items.every((item) => item.preparedQuantity === item.quantity)) {
    throw AppError.conflict('Toutes les quantités doivent être préparées avant la sortie.');
  }

  const claimedOrder = await Order.findOneAndUpdate(
    { _id: orderId, shop: shopId, fulfillmentStatus: 'ready' },
    { $set: { fulfillmentStatus: 'preparing' } },
    { new: true }
  );
  if (!claimedOrder) {
    const currentOrder = await Order.findOne({ _id: orderId, shop: shopId });
    if (currentOrder?.fulfillmentStatus === 'fulfilled') return currentOrder.toDTO();
    throw AppError.conflict('La sortie de cette commande est déjà en cours.');
  }

  const decremented = [];
  try {
    for (const item of order.items) {
      const result = await Product.findOneAndUpdate(
        { _id: item.productId, shop: shopId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!result) {
        throw AppError.badRequest(
          `Stock insuffisant pour "${item.productName}" au moment de la sortie.`,
          ErrorCodes.INSUFFICIENT_STOCK
        );
      }
      decremented.push({ productId: item.productId, quantity: item.quantity });
    }

    await InventoryMovement.insertMany(
      order.items.map((item) => ({
        shop: shopId,
        product: item.productId,
        quantity: -item.quantity,
        type: INVENTORY_MOVEMENT_TYPES.STOCK_OUT,
        source: INVENTORY_MOVEMENT_SOURCES.SALE,
        reference: `Order #${order._id}`,
        performedBy
      }))
    );

    order.status = 'completed';
    order.fulfillmentStatus = 'fulfilled';
    order.stockReleasedAt = new Date();
    await order.save();
  } catch (error) {
    await Promise.all([
      Order.updateOne(
        { _id: orderId, shop: shopId, fulfillmentStatus: 'preparing' },
        { $set: { fulfillmentStatus: 'ready' } }
      ),
      decremented.map((done) =>
        Product.findOneAndUpdate(
          { _id: done.productId, shop: shopId },
          { $inc: { stock: done.quantity } }
        )
      )
    ].flat());
    throw error;
  }

  if (order.customer) {
    await Customer.findByIdAndUpdate(order.customer, {
      $inc: { totalOrders: 1, totalSpent: order.total, currentDebt: order.debtAmount },
      $set: { lastOrderAt: new Date() }
    });
  }

  return order.toDTO();
};

export const getOrders = async (shopId, { limit = 50, page = 1, paymentStatus } = {}) => {
  const query = { shop: shopId };
  if (paymentStatus) query.paymentStatus = paymentStatus;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(query)
  ]);

  return {
    orders: orders.map((o) => o.toDTO()),
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    }
  };
};

export const getOrderById = async (shopId, orderId) => {
  const order = await Order.findOne({ _id: orderId, shop: shopId });
  if (!order) throw AppError.notFound('Commande introuvable.');
  return order.toDTO();
};

export const getDashboardSummary = async (shopId) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const [todayStats, creditStats, lowStockCount] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          shop: new mongoose.Types.ObjectId(shopId),
          status: 'completed',
          createdAt: { $gte: startOfDay, $lte: endOfDay }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalProfit: { $sum: '$profit' },
          totalOrders: { $sum: 1 }
        }
      }
    ]),
    Order.aggregate([
      {
        $match: {
          shop: new mongoose.Types.ObjectId(shopId),
          paymentStatus: { $in: ['credit', 'partial'] },
          status: 'completed'
        }
      },
      { $group: { _id: null, totalDebt: { $sum: '$debtAmount' } } }
    ]),
    Product.countDocuments({
      shop: shopId,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    })
  ]);

  const today = todayStats[0] || { totalRevenue: 0, totalProfit: 0, totalOrders: 0 };
  const credits = creditStats[0] || { totalDebt: 0 };

  return {
    today: {
      revenue: today.totalRevenue,
      profit: today.totalProfit,
      orders: today.totalOrders
    },
    credits: { totalDebt: credits.totalDebt },
    stock: { lowStockCount }
  };
};
