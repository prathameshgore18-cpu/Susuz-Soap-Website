"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { money, waLink } from "@/lib/utils";

export function Price({ p, big = false }) {
  return (
    <div className={`price ${big ? "price--big" : ""}`}>
      <b>{money(p.price)}</b>
    </div>
  );
}

export function AddButton({ id, qty = 1, className = "add-btn", children = "Add +" }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`${className} ${done ? "is-added" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        add(id, qty);
        setDone(true);
        setTimeout(() => setDone(false), 1300);
      }}
    >
      {done ? "Added ✓" : children}
    </button>
  );
}

export function Qty({ value, onChange, small = false }) {
  return (
    <div className={`qty ${small ? "qty--sm" : ""}`}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(value - 1)}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

export function WaIcon({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" />
    </svg>
  );
}

export function BuyNow({ p, qty = 1, className = "wa-link" }) {
  const text = [
    "SASUZ | NEW ORDER",
    "Hi SASUZ! I would like to order:",
    "━━━━━━━━━━━━━━━━━━",
    "ORDER SUMMARY",
    `• Product: ${p.name} (${p.size})`,
    `• Quantity: ${qty}`,
    `• Price: ${money(p.price * qty)}`,
    "━━━━━━━━━━━━━━━━━━",
    "Name:",
    "Delivery address & pincode:",
  ].join("\n");
  return (
    <a className={className} href={waLink(text)} target="_blank" rel="noopener noreferrer" data-order-value={p.price * qty} data-order-items={qty} data-order-via="buy-now">
      <WaIcon size={16} /> Buy now on WhatsApp
    </a>
  );
}

/* Fades/slides children in when they scroll into view */
export function Reveal({ as: Tag = "div", className = "", delay = 0, children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) { setShown(true); return; }
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${shown ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}
