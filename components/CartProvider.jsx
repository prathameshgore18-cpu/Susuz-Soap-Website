"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { byId } from "@/lib/data";
import { priceCart } from "@/lib/offers";
import { track } from "@/lib/analytics";

const CartContext = createContext(null);
const KEY = "sasuz-cart-v2";

export function CartProvider({ children }) {
  const [items, setItems] = useState({}); // { productId: qty }
  const [open, setOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [bump, setBump] = useState(0);
  const [quickView, setQuickView] = useState(null); // product id
  const [hydrated, setHydrated] = useState(false);
  const toastTimer = useRef();

  // load saved cart after mount (avoids hydration mismatch)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      const clean = Object.fromEntries(Object.entries(saved).filter(([id, q]) => byId[id] && q > 0));
      setItems(clean);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, hydrated]);

  const toast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 2300);
  }, []);

  const add = useCallback((id, qty = 1, { silent = false } = {}) => {
    setItems((cur) => ({ ...cur, [id]: Math.min(50, (cur[id] || 0) + qty) }));
    setBump((b) => b + 1);
    track("cart", { id, q: qty });
    if (!silent) toast(`${byId[id].name} added to cart`);
  }, [toast]);

  const setQty = useCallback((id, qty) => {
    setItems((cur) => {
      const next = { ...cur };
      if (qty <= 0) delete next[id];
      else next[id] = Math.min(50, qty);
      return next;
    });
  }, []);

  const remove = useCallback((id) => setQty(id, 0), [setQty]);
  const clear = useCallback(() => setItems({}), []);

  const totals = useMemo(() => priceCart(items), [items]);

  // count product views (quick view opened)
  useEffect(() => { if (quickView) track("product", { id: quickView }); }, [quickView]);

  const value = {
    items, add, setQty, remove, clear, totals,
    open, setOpen, toast, toastMsg, bump,
    quickView, setQuickView,
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
