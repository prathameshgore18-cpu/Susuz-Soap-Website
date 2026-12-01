"use client";

import { useState } from "react";
import { byId } from "@/lib/data";
import { Price, AddButton, Reveal } from "./ui";
import ProductImage from "./ProductImage";
import { useCart } from "./CartProvider";

const QUIZ = [
  {
    q: "What bothers your skin the most?",
    opts: [
      { e: "🌥️", t: "Dull, tired skin", s: "I want a natural glow", score: { rupaveda: 3 } },
      { e: "🌗", t: "Uneven tone & dark spots", s: "Marks, tan, pigmentation", score: { samaprabha: 3 } },
      { e: "🔴", t: "Pimples & breakouts", s: "Acne that keeps coming back", score: { vedaclear: 3 } },
      { e: "⏳", t: "Fine lines & tired look", s: "I want a rejuvenating ritual", score: { "hiranya-tejas": 3 } },
    ],
  },
  {
    q: "How does your skin feel by afternoon?",
    opts: [
      { e: "💧", t: "Oily & shiny", s: "Especially on the T-zone", score: { vedaclear: 2 } },
      { e: "🏜️", t: "Dry or tight", s: "Needs extra softness", score: { samaprabha: 1, "hiranya-tejas": 1, rupaveda: 1 } },
      { e: "⚖️", t: "Normal / balanced", s: "Neither too oily nor dry", score: { rupaveda: 1, samaprabha: 1 } },
      { e: "🌓", t: "Oily in places, dry in others", s: "Combination skin", score: { rupaveda: 1, vedaclear: 1 } },
    ],
  },
  {
    q: "Pick the bath you'd love every day",
    opts: [
      { e: "👑", t: "Royal & fragrant", s: "Kesar and chandan", score: { rupaveda: 2 } },
      { e: "✨", t: "Pure luxury", s: "Swarna bhasma & red wine", score: { "hiranya-tejas": 2 } },
      { e: "🥛", t: "Soft & nourishing", s: "Almond, lodhra, manjishta", score: { samaprabha: 2 } },
      { e: "🌿", t: "Fresh & herbal", s: "Neem, tulsi, aloe vera", score: { vedaclear: 2 } },
    ],
  },
];

const WHY = {
  rupaveda: "Your skin is asking for radiance. Rupa Veda's kesar, chandan and Kumkumadi oil are made exactly for that soft, festive glow.",
  samaprabha: "You want an even, balanced complexion. Sama Prabha's lodhra, manjishta and yashtimadhu are classic Ayurvedic herbs for spots and patchy tone.",
  vedaclear: "Your skin needs a deep yet gentle cleanse. Veda Clear's neem, tulsi and multani mitti help keep oil and breakouts in check.",
  "hiranya-tejas": "You deserve a rejuvenating ritual. Hiranya Tejas with Swarna Bhasma in a red wine base is our most luxurious bar.",
};

export default function SkinQuiz() {
  const [step, setStep] = useState(0);
  const [history, setHistory] = useState([]);
  const { setQuickView } = useCart();

  const score = {};
  history.forEach((sc) => Object.entries(sc).forEach(([k, v]) => (score[k] = (score[k] || 0) + v)));

  const pick = (sc) => { setHistory([...history, sc]); setStep(step + 1); };
  const back = () => { setHistory(history.slice(0, -1)); setStep(step - 1); };
  const restart = () => { setHistory([]); setStep(0); };

  const done = step >= QUIZ.length;
  const winner = done ? Object.keys(WHY).filter((id) => byId[id]).sort((a, b) => (score[b] || 0) - (score[a] || 0))[0] : null;
  const p = winner && byId[winner];

  return (
    <section className="section finder" id="finder">
      <div className="container finder__grid">
        <Reveal className="finder__intro">
          <p className="eyebrow">Skin Finder</p>
          <h2>Not sure which soap is yours?</h2>
          <p>Answer three quick questions and we&apos;ll match you with the right luxury bar.</p>
          <ul className="finder__points">
            <li>Takes 30 seconds</li>
            <li>Personal recommendation</li>
            <li>Add to cart in one tap</li>
          </ul>
        </Reveal>

        <div className="quiz" aria-live="polite">
          <div className="quiz__progress"><span style={{ width: `${(Math.min(step, QUIZ.length) / QUIZ.length) * 100}%` }} /></div>
          {!done ? (
            <div key={step} className="quiz__step-wrap">
              <span className="quiz__step">Question {step + 1} of {QUIZ.length}</span>
              <h3>{QUIZ[step].q}</h3>
              <div className="quiz__opts">
                {QUIZ[step].opts.map((o) => (
                  <button key={o.t} className="quiz__opt" onClick={() => pick(o.score)}>
                    <span className="e" aria-hidden="true">{o.e}</span>
                    <span><b>{o.t}</b><small>{o.s}</small></span>
                  </button>
                ))}
              </div>
              {step > 0 && <button className="quiz__back" onClick={back}>← Back</button>}
            </div>
          ) : !p ? (
            <p className="quiz__why">Explore our luxury soaps above to find your match.</p>
          ) : (
            <div className={`quiz__result theme-${p.theme}`}>
              <button className="quiz__result-img" onClick={() => setQuickView(p.id)} aria-label={`View ${p.name}`}>
                <ProductImage product={p} sizes="220px" />
              </button>
              <div>
                <span className="quiz__step">Your perfect match</span>
                <h3>{p.name}</h3>
                <p className="lux__tag">{p.tagline}</p>
                <p className="quiz__why">{WHY[p.id]}</p>
                <Price p={p} />
                <div className="quiz__actions">
                  <AddButton id={p.id} className="btn btn--maroon btn--sm">Add to cart</AddButton>
                  <button className="btn btn--ghost-dark btn--sm" onClick={() => setQuickView(p.id)}>See details</button>
                </div>
                <button className="quiz__back" onClick={restart}>↺ Take the quiz again</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
