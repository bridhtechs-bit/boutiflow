import { Shop } from '../modules/shops/shop.model.js';
import { AppError } from '../errors/AppError.js';
import { ErrorCodes } from '../errors/errorCodes.js';

export const requireShop = async (req, res, next) => {
  try {
    if (!req.user) {
      throw AppError.unauthorized('Utilisateur non authentifié.');
    }

    // Always fetch the shop linked to the authenticated user (SSOT: no trusting shopId in body/query)
    const shop = await Shop.findOne({ owner: req.user._id });

    if (!shop) {
      throw AppError.notFound(
        'Aucune boutique trouvée pour cet utilisateur. Veuillez d\'abord configurer votre boutique.',
        ErrorCodes.NOT_FOUND
      );
    }

    req.shop = shop;
    req.shopId = shop._id;
    next();
  } catch (error) {
    next(error);
  }
};
