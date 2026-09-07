import { User } from '../users/user.model.js';
import { Shop } from '../shops/shop.model.js';
import { hashPassword, comparePassword } from '../../utils/password.js';
import { signToken } from '../../utils/jwt.js';
import { AppError } from '../../errors/AppError.js';
import { ErrorCodes } from '../../errors/errorCodes.js';

export const registerMerchant = async ({ firstName, lastName, email, phone, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw AppError.conflict(
      'Un compte existe déjà avec cette adresse email.',
      ErrorCodes.DUPLICATE_RESOURCE,
      { field: 'email' }
    );
  }

  const passwordHash = await hashPassword(password);

  // Security rule: Backend enforces role = merchant
  const user = await User.create({
    firstName,
    lastName,
    email,
    phone,
    passwordHash,
    role: 'merchant',
    status: 'active'
  });

  const token = signToken({ userId: user._id, role: user.role });

  return {
    user: user.toDTO(),
    token,
    hasShop: false,
    shop: null
  };
};

export const loginMerchant = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw AppError.unauthorized('Email ou mot de passe incorrect.');
  }

  if (user.status !== 'active') {
    throw AppError.forbidden('Votre compte est suspendu. Veuillez contacter le support.');
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw AppError.unauthorized('Email ou mot de passe incorrect.');
  }

  const token = signToken({ userId: user._id, role: user.role });
  const shop = await Shop.findOne({ owner: user._id });

  return {
    user: user.toDTO(),
    token,
    hasShop: !!shop,
    shop: shop ? shop.toDTO() : null
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw AppError.notFound('Utilisateur introuvable.');
  }

  const shop = await Shop.findOne({ owner: user._id });

  return {
    user: user.toDTO(),
    hasShop: !!shop,
    shop: shop ? shop.toDTO() : null
  };
};
