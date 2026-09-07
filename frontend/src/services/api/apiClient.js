import axios from 'axios';
import { storage } from '../storage/localStorage.js';

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Request Interceptor: Attach JWT token if present
apiClient.interceptors.request.use(
  (config) => {
    const token = storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Format errors and handle 401
apiClient.interceptors.response.use(
  (response) => {
    // Return the response data body directly
    return response.data;
  },
  (error) => {
    let message = 'Une erreur réseau est survenue. Vérifiez votre connexion.';
    let code = 'NETWORK_ERROR';
    let details = null;

    if (error.response) {
      const { status, data } = error.response;
      if (data?.error?.message) {
        message = data.error.message;
        code = data.error.code || code;
        details = data.error.details || null;
      } else if (status === 401) {
        message = 'Session expirée. Veuillez vous reconnecter.';
        code = 'UNAUTHORIZED';
        storage.clearAuth();
      } else if (status === 403) {
        message = 'Action non autorisée.';
        code = 'FORBIDDEN';
      } else if (status === 404) {
        message = 'Ressource introuvable.';
        code = 'RESOURCE_NOT_FOUND';
      } else if (status >= 500) {
        message = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
        code = 'SERVER_ERROR';
      }
    }

    const enhancedError = new Error(message);
    enhancedError.code = code;
    enhancedError.details = details;
    enhancedError.statusCode = error.response?.status || 0;

    return Promise.reject(enhancedError);
  }
);
