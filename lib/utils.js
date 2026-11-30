import { SITE } from "./data";

export const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export const offPct = (p) =>
  p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;

export const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export const igLink = `https://www.instagram.com/${SITE.instagram}/`;
