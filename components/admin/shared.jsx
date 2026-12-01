"use client";

import { createContext, useContext, useState } from "react";

export const CATEGORIES = [
  ["premium", "Premium Luxury Soap"],
  ["luxury", "Luxury Soap (counts in soap combos)"],
  ["soap", "Everyday Soap"],
  ["hair", "Hair Care"],
  ["skin", "Skin & Lip Care"],
  ["hamper", "Gift Hamper"],
];
export const CAT_NAME = Object.fromEntries(CATEGORIES.map(([k, v]) => [k, v.split(" (")[0]]));
export const THEMES = ["maroon", "gold", "saffron", "almond", "neem", "rose", "turmeric", "leaf", "coffee", "aloe", "orange", "mint", "blue", "clay"];

export const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "item";
export const rupee = (n) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");

/* Photo thumbnail: shows new (unsaved) photos instantly, and falls back to GitHub while the site redeploys */
export const ThumbCtx = createContext({ pending: {}, rawBase: "" });
export function Thumb({ src, className = "", alt = "" }) {
  const { pending, rawBase } = useContext(ThumbCtx);
  if (!src) return <div className={`${className} adm-noimg`}>No photo</div>;
  return (
    <img
      src={pending[src]?.dataUrl || src}
      alt={alt}
      className={className}
      onError={(e) => {
        if (rawBase && e.currentTarget.dataset.fallback !== "1") { e.currentTarget.dataset.fallback = "1"; e.currentTarget.src = rawBase + src; }
      }}
    />
  );
}

/* List editor: type a point and press Enter (or tap Add); tap × to remove; tap a suggestion to add it */
export function ChipInput({ value = [], onChange, placeholder, suggestions = [], max = 20 }) {
  const [text, setText] = useState("");
  const has = (v) => value.some((x) => x.toLowerCase() === v.toLowerCase());
  const add = (raw) => {
    const v = String(raw ?? text).trim().replace(/\s+/g, " ");
    if (v && !has(v) && value.length < max) onChange([...value, v]);
    if (raw === undefined) setText("");
  };
  const unused = suggestions.filter((s) => !has(s)).slice(0, 8);
  return (
    <div className="adm-chips">
      {value.length > 0 && (
        <div className="adm-chips__list">
          {value.map((v, i) => (
            <span key={v + i} className="adm-chip">
              {v}
              <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>×</button>
            </span>
          ))}
        </div>
      )}
      <div className="adm-chips__add">
        <input
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => add()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
            else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
          }}
        />
        <button type="button" className="adm-btn adm-btn--sm" onMouseDown={(e) => e.preventDefault()} onClick={() => add()}>Add</button>
      </div>
      {unused.length > 0 && (
        <div className="adm-chips__sugg">
          <span>Quick add:</span>
          {unused.map((s) => <button type="button" key={s} onClick={() => add(s)}>+ {s}</button>)}
        </div>
      )}
    </div>
  );
}

export const BENEFIT_IDEAS = {
  soap: ["Deep cleanses", "Moisturises skin", "Gentle on skin", "Revives natural glow", "Helps prevent breakouts", "Soothes irritation"],
  luxury: ["Radiant glow", "Evens skin tone", "Deeply nourishes", "Soft, supple skin", "Gentle on skin"],
  premium: ["Golden glow", "Deeply nourishes", "Evens skin tone", "Luxurious lather"],
  hair: ["Reduces hair fall", "Strengthens roots", "Nourishes scalp", "Adds natural shine", "Controls dandruff"],
  skin: ["Hydrates", "Soothes skin", "Controls oil", "Soft, smooth lips", "Helps control acne"],
  hamper: ["Perfect for gifting", "Festive packing", "Handmade with love"],
};
export const INGREDIENT_IDEAS = {
  soap: ["Neem", "Tulsi", "Aloe vera", "Turmeric", "Rose", "Coffee", "Multani mitti", "Coconut oil", "Honey"],
  luxury: ["Kesar (saffron)", "Chandan (sandalwood)", "Turmeric", "Almond oil", "Rose", "Honey"],
  premium: ["Suvarna bhasma", "Kesar (saffron)", "Chandan (sandalwood)", "Almond oil"],
  hair: ["Bhringraj", "Amla", "Coconut oil", "Hibiscus", "Methi", "Curry leaves"],
  skin: ["Neem", "Tulsi", "Aloe vera", "Beeswax", "Shea butter", "Lychee"],
  hamper: ["Ubtan soap", "Ubtan", "Abhyanga oil", "Diyas"],
};
