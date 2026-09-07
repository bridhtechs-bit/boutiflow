const TOKEN_KEY = 'boutiflow_token';
const USER_KEY = 'boutiflow_user';
const SHOP_KEY = 'boutiflow_shop';

export const storage = {
  getToken: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setToken: (token) => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      console.error('Storage setToken error', e);
    }
  },
  getUser: () => {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  setUser: (user) => {
    try {
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.error('Storage setUser error', e);
    }
  },
  getShop: () => {
    try {
      const data = localStorage.getItem(SHOP_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  setShop: (shop) => {
    try {
      if (shop) localStorage.setItem(SHOP_KEY, JSON.stringify(shop));
      else localStorage.removeItem(SHOP_KEY);
    } catch (e) {
      console.error('Storage setShop error', e);
    }
  },
  clearAuth: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(SHOP_KEY);
    } catch (e) {
      console.error('Storage clearAuth error', e);
    }
  }
};
