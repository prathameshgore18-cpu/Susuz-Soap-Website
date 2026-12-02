import crypto from "crypto";

/* Order records kept by the admins (stored in the same free Upstash Redis as visitor stats). */

export const STATUSES = ["new", "packed", "shipped", "delivered", "cancelled"];
export const PAYMENTS = ["paid", "pending"];
export const METHODS = ["upi", "cash", "bank", "card", "cod", "other"];
export const SOURCES = ["website", "whatsapp", "instagram", "offline", "other"];

const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const money = (v, max = 10_000_000) => {
  const n = Math.round(Number(v) * 100) / 100;
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0;
};
const pick = (v, list, dflt) => (list.includes(v) ? v : dflt);

export const newOrderId = () => {
  const d = new Date(Date.now() + 5.5 * 3600e3).toISOString();
  return `O${d.slice(2, 4)}${d.slice(5, 7)}${d.slice(8, 10)}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};

/* Checks and tidies an order sent from the admin panel. Throws a friendly message if something is wrong. */
export function cleanOrder(input, { productIds = new Set() } = {}) {
  const o = input && typeof input === "object" ? input : {};
  const date = /^\d{4}-\d{2}-\d{2}$/.test(o.date || "") ? o.date : null;
  if (!date) throw new Error("Please choose the order date.");
  const items = (Array.isArray(o.items) ? o.items : [])
    .slice(0, 50)
    .map((it) => ({
      ...(productIds.has(it?.id) ? { id: it.id } : {}),
      name: str(it?.name, 80),
      qty: Math.min(Math.max(parseInt(it?.qty, 10) || 0, 0), 1000),
      price: money(it?.price, 1_000_000),
    }))
    .filter((it) => it.name && it.qty > 0);
  if (!items.length) throw new Error("Please add at least one item with a quantity.");
  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const discount = Math.min(money(o.discount), subtotal);
  const shipping = money(o.shipping, 100_000);
  const total = Math.round((subtotal - discount + shipping) * 100) / 100;
  const payment = pick(o.payment, PAYMENTS, "pending");
  return {
    id: /^[A-Za-z0-9-]{4,40}$/.test(o.id || "") ? o.id : newOrderId(),
    orderNo: str(o.orderNo, 40),
    date,
    customer: { name: str(o.customer?.name, 80), phone: str(o.customer?.phone, 20), city: str(o.customer?.city, 60) },
    items,
    subtotal: Math.round(subtotal * 100) / 100,
    discount,
    shipping,
    total,
    payment,
    received: payment === "paid" ? total : Math.min(money(o.received), total),
    method: pick(o.method, METHODS, "upi"),
    status: pick(o.status, STATUSES, "new"),
    source: pick(o.source, SOURCES, "whatsapp"),
    note: str(o.note, 500),
  };
}

/* sort orders newest first: by order date, then by when they were added */
export const orderScore = (o) => Date.parse(`${o.date}T00:00:00+05:30`) + ((o.createdAt || 0) % 864e5);
