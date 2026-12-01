"use client";

import { useState } from "react";
import { INGREDIENTS, byId } from "@/lib/data";
import { useCart } from "./CartProvider";
import { Reveal } from "./ui";

function Leaf({ color }) {
  return (
    <svg viewBox="0 0 64 64" width="46" height="46" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={color} opacity=".14" />
      <path d="M18 44c0-16 12-26 30-26 0 18-10 30-26 30-2 0-4-1-4-4Z" fill={color} />
      <path d="M20 46c6-8 14-14 24-20" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

export default function Ingredients() {
  const [i, setI] = useState(0);
  const { setQuickView } = useCart();
  const ing = INGREDIENTS[i];
  return (
    <section className="section ingredients" id="ingredients">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Inside Every Bar</p>
          <h2>Ingredients you can pronounce</h2>
          <p>Tap an ingredient to see what it does and where you&apos;ll find it.</p>
        </Reveal>
        <div className="ing">
          <div className="ing__list" role="tablist">
            {INGREDIENTS.map((x, n) => (
              <button key={x.name} role="tab" aria-selected={n === i} className={`ing__btn ${n === i ? "is-active" : ""}`} onClick={() => setI(n)}>
                <Leaf color={x.color} />
                <b>{x.name}</b>
                <small>{x.en}</small>
              </button>
            ))}
          </div>
          <div className="ing__panel" key={ing.name} data-big={ing.name}>
            <p className="eyebrow">Ingredient</p>
            <h3>{ing.name}</h3>
            <p className="en">{ing.en}</p>
            <p>{ing.text}</p>
            <p className="meta-label">Find it in</p>
            <div className="ing__found">
              {ing.in.filter((id) => byId[id]).map((id) => (
                <button key={id} onClick={() => setQuickView(id)}>{byId[id].name} →</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
