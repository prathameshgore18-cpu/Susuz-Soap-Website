import Image from "./SmartImage";
import { byId, FIXED_COMBOS } from "@/lib/data";
import { money } from "@/lib/utils";
import ComboAddButton from "./ComboAddButton";
import { Price, AddButton, BuyNow, Reveal } from "./ui";

/* Hiranya Tejas — Swarna Bhasma spotlight */
export function GoldStory() {
  const p = byId["hiranya-tejas"];
  if (!p) return null;
  return (
    <section className="section gold" id="swarna">
      <div className="container gold__grid">
        <Reveal className="gold__media">
          <Image src="/images/gallery/suvarna-bhasma.webp" alt="The golden secret of Suvarna Bhasma" fill sizes="(max-width: 900px) 100vw, 560px" style={{ objectFit: "cover" }} />
        </Reveal>
        <Reveal className="gold__copy" delay={120}>
          <p className="eyebrow">Premium Luxury Soap</p>
          <h2>Hiranya Tejas — enriched with Swarna Bhasma</h2>
          <p>
            Suvarna Bhasma is a classical Ayurvedic preparation made from purified gold, processed through traditional methods.
            In Ayurveda, gold is revered as <em>Rasayana</em> — the ultimate rejuvenator.
          </p>
          <ol className="gold__steps">
            <li><b>Added in small quantities</b><span>A tiny, carefully measured amount for safety and effect.</span></li>
            <li><b>Blended in the soap base</b><span>Mixed well with oils and herbal extracts in a red wine base.</span></li>
            <li><b>Evenly distributed</b><span>So every bar carries the same goodness.</span></li>
          </ol>
          <div className="gold__buy">
            <Price p={p} big />
            <AddButton id={p.id} className="btn btn--gold">Add Hiranya Tejas</AddButton>
          </div>
          <BuyNow p={p} className="wa-link wa-link--light" />
        </Reveal>
      </div>
    </section>
  );
}

/* Hair care ritual band */
export function HairRitual() {
  const combo = FIXED_COMBOS.find((c) => c.id === "hair-duo");
  const oil = byId["hair-oil"];
  if (!oil) return null;
  const normal = combo ? combo.items.reduce((s, id) => s + byId[id].price, 0) : 0;
  return (
    <section className="section hair" id="hair">
      <div className="container hair__grid">
        <Reveal className="hair__copy">
          <p className="eyebrow">New Launch · Hair Care</p>
          <h2>Stronger roots, the Ayurvedic way</h2>
          <p>
            Our Anti Hair Fall Oil is slow-blended with Keshraj (Bhringraj), Jaswand, Bramhi, Amalaki, curry leaves and more.
            Pair it with the Triphala, Ritha &amp; Shikakai shampoo for complete care.
          </p>
          <div className="pills">{oil.ingredients.map((x) => <span key={x} className="pill">🌿 {x}</span>)}</div>
          {combo && <div className="hair__combo">
            <div>
              <b>{combo.name}</b>
              <small>{combo.desc}</small>
              <div className="price"><b>{money(combo.price)}</b><s>{money(normal)}</s><span className="off">Save {money(normal - combo.price)}</span></div>
            </div>
            <ComboAddButton ids={combo.items} label="Add Hair Care Duo" />
          </div>}
        </Reveal>
        <Reveal className="hair__media" delay={120}>
          <div className="hair__img hair__img--a">
            <Image src="/images/gallery/hair-oil-lifestyle.webp" alt="Sasuz Anti Hair Fall Oil" fill sizes="(max-width: 900px) 100vw, 560px" style={{ objectFit: "cover" }} />
          </div>
          <div className="hair__img hair__img--b">
            <Image src="/images/products/shampoo.webp" alt="Sasuz Anti Hair Fall Shampoo" fill sizes="240px" style={{ objectFit: "cover" }} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* Founder story */
export function Story() {
  return (
    <section className="section story" id="story">
      <div className="container story__grid">
        <Reveal className="story__visual">
          <div className="story__frame">
            <Image src="/images/brand/logo-full.webp" alt="SASUZ — Two women. One support. Infinite strength." width={900} height={760} sizes="(max-width: 900px) 80vw, 440px" />
          </div>
          <div className="story__quote">“Two women. One support. Infinite strength.”</div>
        </Reveal>
        <Reveal className="story__copy" delay={120}>
          <p className="eyebrow">Our Story</p>
          <h2>Made by hand, with a doctor&apos;s care.</h2>
          <p>
            SASUZ is founded by Dr. Pranjal on one simple belief: what goes on your skin should be as pure and honest as the food on
            your plate. Every product begins with ingredients Ayurveda has trusted for generations — kesar, chandan, swarna bhasma,
            neem, tulsi, manjishta — and a doctor&apos;s eye for care.
          </p>
          <p>Every bar is made in small batches, so each one gets the attention it deserves. Our name carries our promise: two women, one support, infinite strength.</p>
          <ol className="process">
            <li><b>Choose</b><span>Herbs & oils picked one by one</span></li>
            <li><b>Blend</b><span>Mixed by hand in small batches</span></li>
            <li><b>Rest</b><span>Bars set and rest before packing</span></li>
            <li><b>Pack</b><span>Hand-packed and sent with love</span></li>
          </ol>
          <a className="link-arrow" href="https://www.instagram.com/iam_pranjal111/" target="_blank" rel="noopener noreferrer">Meet Dr. Pranjal on Instagram →</a>
        </Reveal>
      </div>
    </section>
  );
}

/* New collection banner */
export function CollectionBanner() {
  return (
    <section className="section collection">
      <div className="container collection__grid">
        <Reveal className="collection__img">
          <Image src="/images/gallery/new-collection.webp" alt="Sasuz new collection — Neem, Coffee, Rose, Aloe Vera, D-Tan and Menthol soaps" fill sizes="(max-width: 900px) 100vw, 560px" style={{ objectFit: "cover" }} />
        </Reveal>
        <Reveal className="collection__copy" delay={120}>
          <p className="eyebrow">New Soaps · New Packing</p>
          <h2>Same goodness of Ayurveda, in a fresh new look</h2>
          <p>Our everyday collection — gentle Ayurvedic bars for the whole family. Natural ingredients, no harsh chemicals, suitable for all skin types.</p>
          <ul className="collection__list">
            <li><b>Neem</b> purifies & helps prevent breakouts</li>
            <li><b>Coffee</b> brightens & refreshes</li>
            <li><b>Rose</b> for clearer, healthier skin</li>
            <li><b>Aloe Vera</b> moisturises & soothes</li>
            <li><b>D-Tan</b> helps remove tan & evens tone</li>
            <li><b>Menthol</b> instant cooling</li>
          </ul>
          <a href="#shop" className="btn btn--maroon">Shop everyday soaps</a>
        </Reveal>
      </div>
    </section>
  );
}
