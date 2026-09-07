import { verifyToken } from '../utils/jwt.js';
import { User } from '../modules/users/user.model.js';
import { AppError } from '../errors/AppError.js';
import { ErrorCodes } from '../errors/errorCodes.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Token d\'authentification manquant ou invalide.');
    }

    const token = authHeader.split(' ')[1];
    let decoded;

    try {
      decoded = verifyToken(token);
    } catch (err) {
      throw AppError.unauthorized('Session expirée ou token invalide. Veuillez vous reconnecter.');
    }

    const user = await User.findById(decoded.userId);
    if (!user || user.status !== 'active') {
      throw AppError.unauthorized('Utilisateur introuvable ou compte suspendu.');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
