"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";

export interface CartProduct {
  productId: string;
  name: string;
  slug: string;
  imageurl: string;
  price: number;
  mrp?: number;
  category: string;
}

export interface CartLine extends CartProduct {
  quantity: number;
}

interface CartContextType {
  cart: CartLine[];
  addToCart: (product: CartProduct, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  cartCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("saurav-cart");
      if (savedCart) {
        const timer = setTimeout(() => {
          setCart(JSON.parse(savedCart));
        }, 0);
        return () => clearTimeout(timer);
      }
    } catch (error) {
      console.error("Error loading cart:", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("saurav-cart", JSON.stringify(cart));
    } catch (error) {
      console.error("Error saving cart:", error);
    }
  }, [cart]);

  const addToCart = useCallback((product: CartProduct, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.productId === product.productId);
      if (existing) {
        return prev.map((p) =>
          p.productId === product.productId
            ? { ...p, quantity: Math.min(p.quantity + quantity, 99) }
            : p
        );
      }
      return [...prev, { ...product, quantity: Math.min(Math.max(1, quantity), 99) }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) =>
      prev
        .map((p) => (p.productId === productId ? { ...p, quantity: Math.max(0, quantity) } : p))
        .filter((p) => p.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((p) => p.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isInCart = useCallback(
    (productId: string) => cart.some((p) => p.productId === productId),
    [cart]
  );

  const cartCount = cart.reduce((sum, p) => sum + p.quantity, 0);
  const subtotal = cart.reduce((sum, p) => sum + p.price * p.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isInCart,
        cartCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}