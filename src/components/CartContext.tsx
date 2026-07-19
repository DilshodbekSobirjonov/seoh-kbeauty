'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  DEFAULT_MAXIMUM_ORDER_AMOUNT,
  DEFAULT_MINIMUM_ORDER_AMOUNT,
  type OrderLimits,
} from '@/lib/order-limits';
import { MAX_CART_QUANTITY, normalizeStoredCart, type CartItem } from '@/lib/cart';

type CartContextType = {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  orderLimits: OrderLimits;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  orderLimits = {
    minimumOrderAmount: DEFAULT_MINIMUM_ORDER_AMOUNT,
    maximumOrderAmount: DEFAULT_MAXIMUM_ORDER_AMOUNT,
  },
}: {
  children: React.ReactNode;
  orderLimits?: OrderLimits;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('seoh_cart');
    if (saved) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setItems(normalizeStoredCart(JSON.parse(saved)));
      } catch {
        localStorage.removeItem('seoh_cart');
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('seoh_cart', JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToCart = (newItem: CartItem) => {
    setItems(prev => {
      if (!Number.isFinite(newItem.quantity)) return prev;
      const maximum = Math.min(MAX_CART_QUANTITY, newItem.stock ?? MAX_CART_QUANTITY);
      if (maximum < 1) return prev;
      const requestedQuantity = Math.max(1, Math.min(maximum, Math.trunc(newItem.quantity)));
      const existing = prev.find(i => i.id === newItem.id);
      if (existing) {
        return prev.map(i => i.id === newItem.id ? { ...i, quantity: Math.min(maximum, i.quantity + requestedQuantity) } : i);
      }
      return [...prev, { ...newItem, quantity: requestedQuantity }];
    });
  };

  const removeFromCart = (id: string) => setItems(prev => prev.filter(i => i.id !== id));
  
  const updateQuantity = (id: string, quantity: number) => {
    if (!Number.isFinite(quantity) || quantity < 1) return;
    setItems(prev => prev.map(i => i.id === id
      ? { ...i, quantity: Math.min(MAX_CART_QUANTITY, i.stock ?? MAX_CART_QUANTITY, Math.trunc(quantity)) }
      : i));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, orderLimits }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
