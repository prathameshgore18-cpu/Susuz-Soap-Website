import Image from "./SmartImage";
import { FAQ, SITE } from "@/lib/data";
import { igLink, waLink } from "@/lib/utils";
import { Reveal, WaIcon } from "./ui";

export function Faq() {
  return (
    <section className="section faq" id="faq">
      <div className="container faq__grid">
        <Reveal className="section-head section-head--left">
          <p className="eyebrow">Questions</p>
          <h2>Good to know</h2>
          <p>Still have a question? Message us — we&apos;re happy to help.</p>
          <a className="btn btn--wa" href={waLink("Hi Sasuz! I have a question: ")} target="_blank" rel="noopener noreferrer">
            <WaIcon /> {SITE.phoneDisplay}
          </a>
        </Reveal>
        <div className="faq__list">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InstaBand() {
  return (
    <section className="insta">
      <div className="container insta__inner">
        <div>
          <p className="eyebrow">@{SITE.instagram}</p>
          <h2>Join the Sasuz family on Instagram</h2>
          <p>New launches, festive hampers and skin-care tips from Dr. Pranjal.</p>
        </div>
        <a className="btn btn--gold" href={igLink} target="_blank" rel="noopener noreferrer">Follow @{SITE.instagram}</a>
      </div>
    </section>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Image src="/images/brand/logo-full.webp" alt="SASUZ — Two women. One support. Infinite strength." width={900} height={760} className="footer__logo" sizes="200px" />
          <p className="footer__tag">Self-care · Beauty · Wellness<br />Thoughtfully crafted for your everyday care.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <a href="#luxury">Luxury Soaps</a>
          <a href="#combos">Combo Offers</a>
          <a href="#shop">Everyday Soaps</a>
          <a href="#hair">Hair Care</a>
          <a href="#hampers">Gift Hampers</a>
        </div>
        <div>
          <h4>Help</h4>
          <a href="#finder">Skin Finder</a>
          <a href="#faq">FAQs</a>
          <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp: {SITE.phoneDisplay}</a>
          <a href={igLink} target="_blank" rel="noopener noreferrer">Instagram @{SITE.instagram}</a>
        </div>
        <div>
          <h4>Our promise</h4>
          <p>Handmade in small batches in Maharashtra, India. For external use only — please patch test before first use.</p>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} SASUZ Ayurvedic Care. Founded by Dr. Pranjal.</span>
        <span>Two women. One support. Infinite strength.</span>
      </div>
    </footer>
  );
}
