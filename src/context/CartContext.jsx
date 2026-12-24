import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { COUPONS, SHIPPING_FEE, SHIPPING_FREE_THRESHOLD } from '../../shared/catalog.js';

const CART_KEY = 'hanan-cart-v1';
const COUPON_KEY = 'hanan-coupon-v1';
const CartContext = createContext(null);

function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const stored = readStorage(CART_KEY, []);
    return Array.isArray(stored)
      ? stored
          .filter((item) => item && item._id)
          .map((item) => ({
            ...item,
            variantName: item.variantName || null,
            cartKey: item.cartKey || `${item._id}::${item.variantName || ''}`
          }))
      : [];
  });
  const [coupon, setCoupon] = useState(() => {
    const stored = readStorage(COUPON_KEY, null);
    return stored && COUPONS[stored.code] ? COUPONS[stored.code] : null;
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (coupon) localStorage.setItem(COUPON_KEY, JSON.stringify(coupon));
    else localStorage.removeItem(COUPON_KEY);
  }, [coupon]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((current) => !current), []);

  const addItem = useCallback((product, quantity = 1, openDrawer = false) => {
    const productId = product._id || product.id;
    const variantName = product.selectedVariant || product.variantName || null;
    const cartKey = `${productId}::${variantName || ''}`;
    if (!productId || Number(product.stock) === 0) return;

    const maxStock = Number(product.stock) || 99;
    const safeQuantity = Math.max(1, Math.min(Number(quantity) || 1, maxStock));

    setItems((current) => {
      const existing = current.find((item) => (item.cartKey || item._id) === cartKey);
      if (existing) {
        return current.map((item) =>
          (item.cartKey || item._id) === cartKey
            ? { ...item, quantity: Math.min(item.quantity + safeQuantity, maxStock) }
            : item
        );
      }
      return [
        ...current,
        {
          _id: productId,
          cartKey,
          variantName,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          price: product.price,
          oldPrice: product.oldPrice,
          image: product.image || null,
          art: product.art,
          colorway: product.colorway,
          stock: maxStock,
          quantity: safeQuantity
        }
      ];
    });

    if (openDrawer) setIsOpen(true);
  }, []);

  const updateQuantity = useCallback((itemKey, quantity) => {
    const nextQuantity = Number(itemKey ? quantity : 0);
    setItems((current) =>
      nextQuantity <= 0
        ? current.filter((item) => (item.cartKey || item._id) !== itemKey)
        : current.map((item) =>
            (item.cartKey || item._id) === itemKey
              ? { ...item, quantity: Math.min(nextQuantity, Number(item.stock) || 99) }
              : item
          )
    );
  }, []);

  const removeItem = useCallback((itemKey) => {
    setItems((current) => current.filter((item) => (item.cartKey || item._id) !== itemKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
    setIsOpen(false);
  }, []);

  const applyCoupon = useCallback((code) => {
    const normalized = String(code || '').trim().toUpperCase();
    const found = COUPONS[normalized];
    if (!found) {
      setCoupon(null);
      return { ok: false, message: 'This coupon code is not valid' };
    }
    setCoupon(found);
    return { ok: true, code: found.code, message: `${found.label} applied` };
  }, []);

  const clearCoupon = useCallback(() => setCoupon(null), []);

  const count = useMemo(
    () => items.reduce((total, item) => total + Number(item.quantity || 0), 0),
    [items]
  );
  const subtotal = useMemo(
    () => items.reduce((total, item) => total + Number(item.price || 0) * Number(item.quantity || 0), 0),
    [items]
  );
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const shipping = subtotal === 0 || subtotal >= SHIPPING_FREE_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shipping);
  const freeShippingRemaining = Math.max(0, SHIPPING_FREE_THRESHOLD - subtotal);

  const value = useMemo(() => ({
    items,
    count,
    subtotal,
    discount,
    shipping,
    total,
    freeShippingRemaining,
    coupon,
    isOpen,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    clearCoupon,
    openCart,
    closeCart,
    toggleCart
  }), [
    items,
    count,
    subtotal,
    discount,
    shipping,
    total,
    freeShippingRemaining,
    coupon,
    isOpen,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    clearCoupon,
    openCart,
    closeCart,
    toggleCart
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
