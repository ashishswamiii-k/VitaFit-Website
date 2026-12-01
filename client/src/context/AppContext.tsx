import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import type { CartLine, Product, User, WebsiteSetting } from '../types';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  settings: WebsiteSetting | null;
  products: Product[];
  cart: CartLine[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  compareIds: string[];
  theme: 'botanical' | 'forest-dark';
  lang: 'en' | 'hi';
  isOnline: boolean;
  cartDrawerOpen: boolean;
  searchOpen: boolean;
  compareOpen: boolean;
  toasts: ToastMessage[];
  setCartDrawerOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setCompareOpen: (open: boolean) => void;
  toggleTheme: () => void;
  toggleLang: () => void;
  refreshSession: () => Promise<void>;
  refreshCatalog: () => Promise<void>;
  logout: () => Promise<void>;
  addToCart: (line: CartLine) => void;
  updateCartQty: (variantId: string, qty: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => Promise<void>;
  markRecentlyViewed: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  notify: (title: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_LS_KEY = 'vitafit_cart_v3';
const GUEST_TOKEN_KEY = 'vitafit_guest_token_v3';
const THEME_LS_KEY = 'vitafit_theme_v3';
const LANG_LS_KEY = 'vitafit_lang_v3';
const RECENT_LS_KEY = 'vitafit_recent_v3';

function getGuestToken(): string {
  let token = localStorage.getItem(GUEST_TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID ? crypto.randomUUID() : `guest-${Date.now()}`;
    localStorage.setItem(GUEST_TOKEN_KEY, token);
  }
  return token;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [settings, setSettings] = useState<WebsiteSetting | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(CART_LS_KEY);
      return raw ? (JSON.parse(raw) as CartLine[]) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_LS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [theme, setTheme] = useState<'botanical' | 'forest-dark'>(() => {
    return localStorage.getItem(THEME_LS_KEY) === 'forest-dark' ? 'forest-dark' : 'botanical';
  });
  const [lang, setLang] = useState<'en' | 'hi'>(() => {
    return localStorage.getItem(LANG_LS_KEY) === 'hi' ? 'hi' : 'en';
  });
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
      setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_LS_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(LANG_LS_KEY, lang);
  }, [lang]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const syncCartToServer = useCallback((lines: CartLine[]) => {
    localStorage.setItem(CART_LS_KEY, JSON.stringify(lines));
    apiRequest('/cart', {
      method: 'PUT',
      body: JSON.stringify({
        guestToken: getGuestToken(),
        items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      }),
    }).catch(() => {});
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const [settingsRes, prodRes] = await Promise.all([
        apiRequest<{ settings: WebsiteSetting }>('/settings'),
        apiRequest<{ products: Product[] }>('/products'),
      ]);
      setSettings(settingsRes.settings);
      setProducts(prodRes.products);
    } catch {
      // Handled gracefully if backend offline temporarily
    }
  }, []);

  const refreshSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const meRes = await apiRequest<{ user: User | null }>('/auth/me');
      setUser(meRes.user);
      if (meRes.user) {
        const wl = await apiRequest<{ wishlist: Array<{ productId: string }> }>('/customer/wishlist');
        setWishlistIds(wl.wishlist.map((w) => w.productId));
      } else {
        setWishlistIds([]);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
    refreshSession();
  }, [refreshCatalog, refreshSession]);

  const logout = useCallback(async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
    setUser(null);
    setWishlistIds([]);
    notify('Signed out cleanly.', 'info');
  }, [notify]);

  const addToCart = useCallback(
    (line: CartLine) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.variantId === line.variantId);
        const next = existing
          ? prev.map((i) =>
              i.variantId === line.variantId
                ? { ...i, quantity: Math.min(20, i.quantity + line.quantity) }
                : i
            )
          : [...prev, line];
        syncCartToServer(next);
        return next;
      });
      setCartDrawerOpen(true);
      notify(`Added ${line.productName} (${line.variantLabel}) to cart.`, 'success');
    },
    [notify, syncCartToServer]
  );

  const updateCartQty = useCallback(
    (variantId: string, qty: number) => {
      setCart((prev) => {
        const next =
          qty <= 0
            ? prev.filter((i) => i.variantId !== variantId)
            : prev.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(20, qty) } : i));
        syncCartToServer(next);
        return next;
      });
    },
    [syncCartToServer]
  );

  const removeFromCart = useCallback(
    (variantId: string) => {
      setCart((prev) => {
        const next = prev.filter((i) => i.variantId !== variantId);
        syncCartToServer(next);
        return next;
      });
    },
    [syncCartToServer]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    syncCartToServer([]);
  }, [syncCartToServer]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        notify('Sign in to save items to your persistent wishlist.', 'info');
        return;
      }
      const res = await apiRequest<{ productIds: string[] }>('/customer/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      setWishlistIds(res.productIds);
      notify(res.productIds.includes(productId) ? 'Saved to wishlist.' : 'Removed from wishlist.', 'success');
    },
    [notify, user]
  );

  const markRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 6);
      localStorage.setItem(RECENT_LS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) return prev.filter((id) => id !== productId);
        if (prev.length >= 3) {
          notify('Compare drawer holds up to 3 items at once.', 'info');
          return prev;
        }
        return [...prev, productId];
      });
    },
    [notify]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'botanical' ? 'forest-dark' : 'botanical'));
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        settings,
        products,
        cart,
        wishlistIds,
        recentlyViewedIds,
        compareIds,
        theme,
        lang,
        isOnline,
        cartDrawerOpen,
        searchOpen,
        compareOpen,
        toasts,
        setCartDrawerOpen,
        setSearchOpen,
        setCompareOpen,
        toggleTheme,
        toggleLang,
        refreshSession,
        refreshCatalog,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        markRecentlyViewed,
        toggleCompare,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
