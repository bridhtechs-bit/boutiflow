import mongoose from 'mongoose';
import { Product } from '../products/product.model.js';
import { Customer } from '../customers/customer.model.js';
import { Order } from './order.model.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

/**
 * ADR-004: MongoDB standalone (pas de Replica Set local) ne supporte pas les sessions de transaction.
 * Stratégie: opérations atomiques conditionnelles ($inc + $gte) en séquence.
 * Sur un Replica Set (production), passer useTransactions: true dans les options pour activer ACID complet.
 */
const USE_TRANSACTIONS = false; // Passer à true en production avec Replica Set

export const createOrder = async (shopId, data) => {
  // 1. Recharger TOUS les produits depuis la base (jamais depuis le frontend)
  const productIds = data.items.map((item) => item.productId);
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
  const stockUpdates = [];

  for (const item of data.items) {
    const product = productMap.get(item.productId);

    if (!product.isAvailable) {
      throw AppError.badRequest(
        `Le produit "${product.name}" n'est pas disponible à la vente.`,
        ErrorCodes.CONFLICT
      );
    }

    if (product.stock < item.quantity) {
      throw AppError.badRequest(
        `Stock insuffisant pour "${product.name}". Disponible : ${product.stock}, demandé : ${item.quantity}.`,
        ErrorCodes.INSUFFICIENT_STOCK,
        { productName: product.name, currentStock: product.stock, requested: item.quantity }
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

    stockUpdates.push({ productId: product._id, quantity: item.quantity });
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

  // 6. Décrémenter chaque stock de façon atomique conditionnelle ($inc + $gte)
  const decremented = [];
  for (const update of stockUpdates) {
    const result = await Product.findOneAndUpdate(
      { _id: update.productId, shop: shopId, stock: { $gte: update.quantity } },
      { $inc: { stock: -update.quantity } },
      { new: true }
    );

    if (!result) {
      // Rollback des décrémentations déjà réalisées
      for (const done of decremented) {
        await Product.findByIdAndUpdate(done.productId, {
          $inc: { stock: done.quantity }
        });
      }
      const failedProduct = productMap.get(update.productId.toString());
      throw AppError.badRequest(
        `Le stock de "${failedProduct?.name}" a changé pendant l'opération. Veuillez réessayer.`,
        ErrorCodes.INSUFFICIENT_STOCK
      );
    }
    decremented.push(update);
  }

  // 7. Créer la commande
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
    status: 'completed',
    source: data.source ?? 'pos',
    paymentStatus,
    amountPaid,
    debtAmount,
    notes: data.notes ?? ''
  });

  // 8. Mettre à jour la fiche client si identifié
  if (customerId) {
    await Customer.findByIdAndUpdate(customerId, {
      $inc: { totalOrders: 1, totalSpent: total, currentDebt: debtAmount },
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
