import { SITE } from "./data";

export const money = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export const offPct = (p) =>
  p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;

// WhatsApp messages are sent without emojis (plain, professional text)
export const stripEmoji = (text) =>
  text
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "")
    .split("\n")
    .map((l) => l.replace(/ {2,}/g, " ").trim())
    .join("\n");

export const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(stripEmoji(text))}`;

export const igLink = `https://www.instagram.com/${SITE.instagram}/`;
