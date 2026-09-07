import { Customer } from './customer.model.js';
import { Order } from '../orders/order.model.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

export const getCustomers = async (shopId, { withDebt } = {}) => {
  const query = { shop: shopId };
  if (withDebt === 'true') {
    query.currentDebt = { $gt: 0 };
  }
  const customers = await Customer.find(query).sort({ currentDebt: -1, name: 1 });
  return customers.map((c) => c.toDTO());
};

export const getCustomerById = async (shopId, customerId) => {
  const customer = await Customer.findOne({ _id: customerId, shop: shopId });
  if (!customer) throw AppError.notFound('Client introuvable.');

  // Récupérer l'historique des commandes de ce client
  const orders = await Order.find({ shop: shopId, customer: customerId })
    .sort({ createdAt: -1 })
    .limit(20);

  return {
    customer: customer.toDTO(),
    orders: orders.map((o) => o.toDTO())
  };
};

export const createCustomer = async (shopId, data) => {
  const customer = await Customer.create({
    shop: shopId,
    name: data.name,
    phone: data.phone || '',
    whatsappNumber: data.whatsappNumber || ''
  });
  return customer.toDTO();
};

export const findOrCreateCustomer = async (shopId, { name, phone }) => {
  if (!name) return null;
  // Chercher par téléphone si fourni
  if (phone) {
    const existing = await Customer.findOne({ shop: shopId, phone: phone.trim() });
    if (existing) return existing;
  }
  // Créer un nouveau client
  const customer = await Customer.create({
    shop: shopId,
    name: name.trim(),
    phone: phone?.trim() || ''
  });
  return customer;
};

/**
 * Enregistre un remboursement de dette client avec journalisation
 */
export const recordPayment = async (shopId, customerId, amount) => {
  const customer = await Customer.findOne({ _id: customerId, shop: shopId });
  if (!customer) throw AppError.notFound('Client introuvable.');

  if (customer.currentDebt <= 0) {
    throw AppError.badRequest('Ce client n\'a aucune dette à solder.', ErrorCodes.CONFLICT);
  }

  const payment = Math.min(amount, customer.currentDebt);
  customer.currentDebt = Math.max(0, customer.currentDebt - payment);

  if (!customer.paymentHistory) {
    customer.paymentHistory = [];
  }
  customer.paymentHistory.unshift({
    amount: payment,
    paymentDate: new Date(),
    notes: `Règlement partiel ou total reçu`
  });

  await customer.save();

  return customer.toDTO();
};
