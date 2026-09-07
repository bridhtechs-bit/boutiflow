import rateLimit from 'express-rate-limit';

/**
 * Limiteur pour les routes sensibles (Authentification: Login / Register)
 * Prévient les attaques par force brute sur les mots de passe.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 tentatives par IP par fenêtre
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Trop de tentatives de connexion. Veuillez patienter 15 minutes avant de réessayer.'
    }
  }
});

/**
 * Limiteur général pour les routes de l'API
 * Prévient le déni de service et le scraping excessif.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // 500 requêtes par 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Limite de requêtes atteinte. Veuillez ralentir.'
    }
  }
});
