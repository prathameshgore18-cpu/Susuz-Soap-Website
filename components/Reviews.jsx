"use client";

import Image from "./SmartImage";
import { useEffect, useRef, useState } from "react";
import { REVIEWS } from "@/lib/data";
import { waLink } from "@/lib/utils";
import { Reveal } from "./ui";

export default function Reviews() {
  const [shot, setShot] = useState(null);
  const track = useRef(null);

  useEffect(() => {
    if (shot === null) return;
    const onKey = (e) => e.key === "Escape" && setShot(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shot]);

  const scroll = (dir) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="section reviews" id="reviews">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Real Messages, Real Skin</p>
          <h2>Our customers say it best</h2>
          <p>Real messages our customers sent us on WhatsApp and Instagram — names hidden for privacy. Tap a card to see the original.</p>
        </Reveal>

        <div className="reviews__summary">
          <div className="reviews__score">
            <span className="big" aria-hidden="true">💛</span>
            <div><b>Loved by our customers</b><small>Every word below is theirs</small></div>
          </div>
          <div className="reviews__tags">
            <span>“smell heavenly”</span><span>“so soft on skin”</span><span>“glow”</span><span>“beautifully packed”</span><span>“highly recommended”</span>
          </div>
        </div>

        <div className="carousel">
          <div className="carousel__track" ref={track}>
            {REVIEWS.map((r, n) => (
              <button key={n} className="review" onClick={() => setShot(n)}>
                <p className="review__text">{r.text}</p>
                {r.translation && <p className="review__trans"><b>In English:</b> {r.translation}</p>}
                <span className="review__see">View original message</span>
                <span className="review__who">
                  <span className="review__avatar" aria-hidden="true">✓</span>
                  <span><b>Verified customer</b>{r.about} · via {r.via}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="carousel__nav">
            <button className="icon-btn" aria-label="Previous reviews" onClick={() => scroll(-1)}>←</button>
            <button className="icon-btn" aria-label="Next reviews" onClick={() => scroll(1)}>→</button>
          </div>
        </div>

        <h3 className="shots-title">Straight from our inbox</h3>
        <div className="shots">
          {REVIEWS.map((r, n) => (
            <button key={r.shot} className="shot" onClick={() => setShot(n)} aria-label={`Open customer screenshot ${n + 1}`}>
              <Image src={r.shot} alt={`Customer message ${n + 1}`} width={r.w} height={r.h} sizes="(max-width: 600px) 50vw, 240px" style={{ width: "100%", height: "auto" }} />
              <span>{r.via}</span>
            </button>
          ))}
        </div>

        <div className="reviews__cta">
          <p>Tried Sasuz? We&apos;d love to hear from you.</p>
          <a className="btn btn--ghost-dark" href={waLink("Hi Sasuz! Here's my review: ")} target="_blank" rel="noopener noreferrer">Send us your review</a>
        </div>
      </div>

      {shot !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setShot(null)}>
          <button className="icon-btn lightbox__close" aria-label="Close" onClick={() => setShot(null)}>✕</button>
          <div className="lightbox__img" onClick={(e) => e.stopPropagation()}>
            <Image src={REVIEWS[shot].shot} alt="Original customer message" width={REVIEWS[shot].w} height={REVIEWS[shot].h} sizes="90vw" style={{ width: "auto", height: "auto", maxHeight: "80vh", maxWidth: "100%" }} />
          </div>
          <p>Original {REVIEWS[shot].via} message · names hidden for privacy</p>
        </div>
      )}
    </section>
  );
}
