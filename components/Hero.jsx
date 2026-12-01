"use client";

import Image from "./SmartImage";
import { useEffect, useState } from "react";
import { LUXURY } from "@/lib/data";
import { Price, AddButton } from "./ui";
import { useCart } from "./CartProvider";

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const { setQuickView } = useCart();
  const p = LUXURY[i] || LUXURY[0];

  useEffect(() => {
    if (paused || LUXURY.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % LUXURY.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <Image src="/images/brand/logo-mark.webp" alt="" width={286} height={406} className="hero__watermark" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">Handcrafted by Dr. Pranjal</p>
          <h1>Ayurveda you can <em>feel</em> on your skin.</h1>
          <p className="hero__lead">
            Luxury Ayurvedic soaps, hair care and gift hampers — made by hand with kesar, chandan, swarna bhasma, neem and
            the herbs our grandmothers trusted.
          </p>
          <div className="hero__ctas">
            <a href="#luxury" className="btn btn--gold">Shop Luxury Soaps</a>
            <a href="#finder" className="btn btn--ghost">Find my soap in 30 sec →</a>
          </div>
          <ul className="hero__trust">
            <li><span>🌿</span>Natural ingredients</li>
            <li><span>✨</span>No harsh chemicals</li>
            <li><span>🤲</span>Small-batch handmade</li>
          </ul>
        </div>

        <div className="spot" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="spot__arch" aria-hidden="true" />
          <div className="spot__stage">
            {LUXURY.map((x, n) => (
              <button
                key={x.id}
                className={`spot__img ${n === i ? "is-active" : ""}`}
                onClick={() => setQuickView(x.id)}
                aria-label={`View ${x.name}`}
                tabIndex={n === i ? 0 : -1}
              >
                <Image src={x.images[0] || "/og-image.jpg"} alt={`${x.name} soap by Sasuz`} fill sizes="(max-width: 900px) 90vw, 520px" priority={n === 0} style={{ objectFit: "cover" }} />
              </button>
            ))}
          </div>
          {p && <div className="spot__card" key={p.id}>
            <div>
              <span className="spot__tag">{p.tagline}</span>
              <h3>{p.name}</h3>
              <Price p={p} />
            </div>
            <AddButton id={p.id} className="btn btn--maroon btn--sm">Add to cart</AddButton>
          </div>}
          <div className="spot__dots" role="tablist" aria-label="Luxury soaps">
            {LUXURY.map((x, n) => (
              <button key={x.id} role="tab" aria-selected={n === i} aria-label={x.name} className={n === i ? "is-active" : ""} onClick={() => setI(n)}>
                <span>{x.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
