"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProductPrice } from "@/lib/products";
import type { Product } from "@/types";

type CartLine = { product: Product; quantity: number };
type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "petal-bloom-cart";

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  if (typeof line.quantity !== "number" || !Number.isInteger(line.quantity) || line.quantity < 1) return false;
  if (!line.product || typeof line.product !== "object") return false;
  const product = line.product as Record<string, unknown>;
  if (typeof product.id !== "string" || typeof product.slug !== "string" || typeof product.name !== "string") return false;
  if (typeof product.image !== "string" || typeof product.price !== "number" || !Number.isFinite(product.price)) return false;
  if (product.discountedPrice !== undefined && product.discountedPrice !== null
    && (typeof product.discountedPrice !== "number" || !Number.isFinite(product.discountedPrice) || product.discountedPrice <= 0 || product.discountedPrice >= product.price)) return false;
  if (typeof product.stock !== "number" || !Number.isInteger(product.stock) || product.stock < 1) return false;
  if (!product.category || typeof product.category !== "object") return false;
  const category = product.category as Record<string, unknown>;
  return typeof category.name === "string" && typeof category.slug === "string" && line.quantity <= product.stock;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed)) setLines(parsed.filter(isCartLine));
        }
      } catch (error) {
        console.error("Could not restore the saved shopping bag.", error);
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
      } catch (error) {
        console.error("Could not save the shopping bag to this browser.", error);
      }
    }
  }, [hydrated, lines]);

  const add = useCallback((product: Product, quantity = 1) => {
    if (product.stock < 1) return;
    setLines((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (!existing) return [...current, { product, quantity: Math.min(quantity, product.stock) }];
      return current.map((line) => line.product.id === product.id
        ? { ...line, quantity: Math.min(line.quantity + quantity, product.stock) }
        : line);
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setLines((current) => quantity < 1 || current.find((line) => line.product.id === productId)?.product.stock === 0
      ? current.filter((line) => line.product.id !== productId)
      : current.map((line) => line.product.id === productId
        ? { ...line, quantity: Math.min(quantity, line.product.stock) }
        : line));
  }, []);
  const remove = useCallback((productId: string) => setLines((current) => current.filter((line) => line.product.id !== productId)), []);
  const clear = useCallback(() => setLines([]), []);
  const value = useMemo(() => ({
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal: lines.reduce((sum, line) => sum + getProductPrice(line.product) * line.quantity, 0),
    add,
    setQuantity,
    remove,
    clear,
  }), [lines, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used within CartProvider.");
  return cart;
}
