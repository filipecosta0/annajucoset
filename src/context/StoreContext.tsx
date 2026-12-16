import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  calculateShippingByCep,
  computeCouponDiscount,
  explainCouponRejection,
  formatCouponOff,
  FREE_SHIPPING_THRESHOLD,
  matchCoupon,
  PIX_DISCOUNT_RATE,
  WELCOME_COUPON_CODE,
} from '../data/catalog';
import type { CartItem, Product, ProductColor, ShippingQuote, SizeOption } from '../types/store';
import { useCatalog } from './CatalogContext';

export interface OrderRecord {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'pix' | 'credit';
  status: string;
  cep: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalWithShipping: number;
  pixTotal: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (
    product: Product,
    size: SizeOption,
    color?: ProductColor,
    quantity?: number,
    openDrawer?: boolean
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;

  favorites: string[];
  toggleFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;

  appliedCoupon: string | null;
  couponLabel: string | null;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  cep: string;
  shippingQuote: ShippingQuote | null;
  shippingMethod: 'standard' | 'express';
  setShippingMethod: (method: 'standard' | 'express') => void;
  calculateCep: (rawCep: string) => boolean;

  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;

  isWelcomeOpen: boolean;
  setIsWelcomeOpen: (open: boolean) => void;
  welcomeClaimedEmail: string | null;
  claimWelcomeDiscount: (email: string) => void;

  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => void;

  toast: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  cart: 'annaju_cart_v1',
  favorites: 'annaju_favorites_v1',
  coupon: 'annaju_coupon_v1',
  welcomeEmail: 'annaju_welcome_email_v1',
  welcomeDismissed: 'annaju_welcome_dismissed_v1',
  orders: 'annaju_orders_v1',
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { products, coupons } = useCatalog();
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.cart);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.favorites);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.coupon);
    } catch {
      return null;
    }
  });

  const [welcomeClaimedEmail, setWelcomeClaimedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.welcomeEmail);
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.orders);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(false);
  const [cep, setCep] = useState('');
  const [shippingQuote, setShippingQuote] = useState<ShippingQuote | null>(null);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      if (appliedCoupon) localStorage.setItem(STORAGE_KEYS.coupon, appliedCoupon);
      else localStorage.removeItem(STORAGE_KEYS.coupon);
    } catch {
      // ignore
    }
  }, [appliedCoupon]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    setCart((prev) => {
      if (prev.length === 0) return prev;
      let changed = false;
      const next: CartItem[] = [];
      for (const item of prev) {
        const fresh = products.find((product) => product.id === item.product.id);
        if (!fresh) {
          changed = true;
          continue;
        }
        const color =
          fresh.colors.find((option) => option.name === item.color.name) ??
          fresh.colors[0] ??
          item.color;
        const size = fresh.sizes.includes(item.size) ? item.size : (fresh.sizes[0] ?? item.size);
        const id = `${fresh.id}-${size}-${color.name}`;
        const same =
          id === item.id &&
          size === item.size &&
          color.name === item.color.name &&
          fresh.price === item.product.price &&
          fresh.name === item.product.name &&
          fresh.originalPrice === item.product.originalPrice &&
          fresh.images[0] === item.product.images[0];
        if (!same) changed = true;
        next.push(same ? item : { ...item, id, product: fresh, color, size });
      }
      return changed ? next : prev;
    });
  }, [products]);

  // Welcome trigger: discreetly opens after 3.8s on first visit if not dismissed/claimed
  useEffect(() => {
    const alreadyDismissed = sessionStorage.getItem(STORAGE_KEYS.welcomeDismissed);
    if (welcomeClaimedEmail || alreadyDismissed) return;

    const timer = window.setTimeout(() => {
      setIsWelcomeOpen(true);
    }, 3800);

    return () => window.clearTimeout(timer);
  }, [welcomeClaimedEmail]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const addToCart = (
    product: Product,
    size: SizeOption,
    color?: ProductColor,
    quantity = 1,
    openDrawer = true
  ) => {
    const chosenColor = color ?? product.colors[0];
    const itemId = `${product.id}-${size}-${chosenColor.name}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === itemId);
      if (existing) {
        return prev.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          product,
          size,
          color: chosenColor,
          quantity,
        },
      ];
    });

    if (openDrawer) {
      setIsCartOpen(true);
    } else {
      showToast(`${product.name} (${size}) adicionado à sacola.`);
    }
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Peça removida dos seus favoritos.');
        return prev.filter((id) => id !== productId);
      }
      showToast('Peça salva nos seus favoritos.');
      return [...prev, productId];
    });
  };

  const isFavorite = (productId: string) => favorites.includes(productId);

  const applyCoupon = (rawCode: string): { ok: boolean; message: string } => {
    const coupon = matchCoupon(coupons, rawCode);
    if (!coupon) return { ok: false, message: 'Cupom não encontrado ou expirado.' };
    const currentSubtotal = cart.reduce(
      (acc, item) => acc + item.product.price * item.quantity,
      0
    );
    const rejection = explainCouponRejection(coupon, currentSubtotal);
    if (rejection) return { ok: false, message: rejection };
    setAppliedCoupon(coupon.code);
    return { ok: true, message: `Cupom ${coupon.code} aplicado (${formatCouponOff(coupon)})!` };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  const calculateCep = (rawCep: string): boolean => {
    setCep(rawCep);
    const quote = calculateShippingByCep(rawCep);
    if (quote) {
      setShippingQuote(quote);
      return true;
    }
    return false;
  };

  const claimWelcomeDiscount = (email: string) => {
    setWelcomeClaimedEmail(email);
    setAppliedCoupon(WELCOME_COUPON_CODE);
    try {
      localStorage.setItem(STORAGE_KEYS.welcomeEmail, email);
    } catch {
      // ignore
    }
    showToast('Cupom ANNAJU10 ativado! 10% OFF aplicado na sua sacola.');
  };

  const handleSetIsWelcomeOpen = (open: boolean) => {
    setIsWelcomeOpen(open);
    if (!open) {
      sessionStorage.setItem(STORAGE_KEYS.welcomeDismissed, '1');
    }
  };

  const addOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  };

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );

  const matchedCoupon = appliedCoupon ? matchCoupon(coupons, appliedCoupon) : undefined;

  const discountAmount = useMemo(
    () => (matchedCoupon ? computeCouponDiscount(matchedCoupon, subtotal) : 0),
    [matchedCoupon, subtotal]
  );

  const couponLabel =
    matchedCoupon && discountAmount > 0 ? formatCouponOff(matchedCoupon) : null;

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - discountedSubtotal
  );

  const freeShippingProgress = Math.min(
    100,
    (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const shippingCost = useMemo(() => {
    if (cart.length === 0) return 0;
    const qualifiesFree = discountedSubtotal >= FREE_SHIPPING_THRESHOLD;
    if (shippingQuote) {
      if (shippingMethod === 'standard') {
        return qualifiesFree ? 0 : shippingQuote.standardPrice;
      }
      return shippingQuote.expressPrice;
    }
    return qualifiesFree ? 0 : 19.9;
  }, [cart.length, discountedSubtotal, shippingMethod, shippingQuote]);

  const totalWithShipping = discountedSubtotal + shippingCost;
  const pixTotal = discountedSubtotal * (1 - PIX_DISCOUNT_RATE) + shippingCost;

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        subtotal,
        discountAmount,
        shippingCost,
        totalWithShipping,
        pixTotal,
        remainingForFreeShipping,
        freeShippingProgress,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        favorites,
        toggleFavorite,
        isFavorite,
        appliedCoupon,
        couponLabel,
        applyCoupon,
        removeCoupon,
        cep,
        shippingQuote,
        shippingMethod,
        setShippingMethod,
        calculateCep,
        isSearchOpen,
        setIsSearchOpen,
        isAccountOpen,
        setIsAccountOpen,
        isWelcomeOpen,
        setIsWelcomeOpen: handleSetIsWelcomeOpen,
        welcomeClaimedEmail,
        claimWelcomeDiscount,
        orders,
        addOrder,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
