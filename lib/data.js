import catalog from "@/data/catalog.json";

/* =========================================================
   SASUZ — store settings & product catalogue
   Edit this file to change prices, phone number or product text.
   ========================================================= */

export const SITE = {
  name: "SASUZ",
  // Live website address (used for SEO, sitemap & link previews). Change when you add your own domain.
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://sasuz.vercel.app").replace(/\/$/, ""),
  tagline: "Two women. One support. Infinite strength.",
  whatsapp: "918830867959", // country code + number, digits only
  phoneDisplay: "+91 88308 67959",
  instagram: "sasuzofficial",
  founder: "Dr. Pranjal",
  founderInstagram: "iam_pranjal111",
};

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "luxury", label: "Luxury Soaps" },
  { id: "soap", label: "Everyday Soaps" },
  { id: "hair", label: "Hair Care" },
  { id: "skin", label: "Skin & Lip" },
  { id: "hamper", label: "Gift Hampers" },
];

export const CAT_LABEL = {
  premium: "Premium Luxury Soap",
  luxury: "Luxury Ayurvedic Soap",
  soap: "Ayurvedic Soap",
  hair: "Hair Care",
  skin: "Skin & Lip Care",
  combo: "Combo",
  hamper: "Gift Hamper",
};

/* =========================================================
   PRODUCTS & COMBO OFFERS live in data/catalog.json.
   Edit them from the admin panel (yoursite/admin) or directly in that file.
   ========================================================= */

export const ALL_PRODUCTS = catalog.products;
export const PRODUCTS = catalog.products.filter((p) => !p.hidden);
export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

// Shown together in the "Luxury Soaps" showcase (premium first)
export const LUXURY = PRODUCTS.filter((p) => p.category === "premium" || p.category === "luxury");
// Soaps that count towards the "any 2 / 3 / 5 luxury soaps" combos
export const COMBO_SOAPS = PRODUCTS.filter((p) => p.category === "luxury").map((p) => p.id);

// Special combo offers — applied automatically in the cart
export const LUX_PACKS = [...(catalog.luxPacks || [])].filter((p) => p.n >= 2 && p.price > 0).sort((a, b) => a.n - b.n);
export const FIXED_COMBOS = (catalog.fixedCombos || []).filter((c) => c.items?.length && c.items.every((id) => byId[id]));
export const COMBO_BANNERS = catalog.comboBanners || [];

export const comboSummary = () => LUX_PACKS.map((p) => `${p.n} for ₹${p.price}`).join(", ");

/* ---------------- REVIEWS (real customer messages) ---------------- */
export const REVIEWS = [
  { text: "I tried the handmade soaps I got from you and they're so amazing! They're so soft on skin and smell heavenly. My skin is in love with your soaps — I can really feel the love you've put into each one.", via: "WhatsApp", about: "Handmade soaps", shot: "/images/reviews/review-1.webp", w: 505, h: 776 },
  { text: "I have been using this soap for the last one month and I am extremely happy with the results. It is a pure Ayurvedic soap made with natural ingredients. The quality is excellent. Highly recommended!", via: "WhatsApp", about: "After 1 month of use", shot: "/images/reviews/review-4.webp", w: 407, h: 572 },
  { text: "Mam soap cha glow khup alay, mze kahi dag pdle hote pimples che te pn khup kami zlet.", translation: "Ma'am, the soap has given such a glow! The marks I had from pimples have also reduced a lot.", via: "Instagram", about: "Glow & pimple marks", shot: "/images/reviews/review-3.webp", w: 445, h: 440 },
  { text: "Hey, received the parcel today. These are beautifully packed — I will directly gift these to my cousins. Thank you so much!", via: "Instagram", about: "Gift order", shot: "/images/reviews/review-5.webp", w: 700, h: 905 },
  { text: "I had a very good experience taking the order from Ma'am (Dr. Pranjal). Excellent service with a very positive and professional approach. The products were also of very good quality.", via: "WhatsApp", about: "Order experience", shot: "/images/reviews/review-2.webp", w: 376, h: 438 },
];

/* ---------------- INGREDIENTS ---------------- */
export const INGREDIENTS = [
  { name: "Swarna Bhasma", en: "Purified gold", color: "#C9A14A", in: ["hiranya-tejas"], text: "A classical Ayurvedic preparation of purified gold, revered as a Rasayana — a rejuvenator. Added in very small, carefully measured amounts." },
  { name: "Kesar", en: "Saffron", color: "#D2461E", in: ["rupaveda"], text: "Prized in Ayurveda as varnya — a herb for complexion and radiance. Real kesar goes into every Rupa Veda bar." },
  { name: "Chandan", en: "Sandalwood", color: "#B07A45", in: ["rupaveda", "samaprabha"], text: "Cooling and calming, with a fragrance that stays with you. Traditionally used in lepas to soothe the skin." },
  { name: "Kumkumadi", en: "Saffron oil blend", color: "#E08A2E", in: ["rupaveda"], text: "A famous Ayurvedic beauty oil built around saffron, used for a bright, even-looking complexion." },
  { name: "Manjishta", en: "Indian madder", color: "#A3283A", in: ["samaprabha", "vedaclear"], text: "Ayurveda's go-to herb for clear, even skin — found in both Sama Prabha and Veda Clear." },
  { name: "Lodhra", en: "Symplocos bark", color: "#8A5A3C", in: ["samaprabha"], text: "A traditional complexion herb used in face packs for spots and uneven tone." },
  { name: "Neem", en: "Azadirachta indica", color: "#3F7A34", in: ["vedaclear", "neem-soap", "neem-facewash"], text: "The classic purifier of Ayurveda, trusted for centuries for skin that breaks out." },
  { name: "Tulsi", en: "Holy basil", color: "#5E8F48", in: ["vedaclear", "neem-facewash"], text: "Fresh and clarifying — the natural partner to neem for clear-looking skin." },
  { name: "Bhringraj", en: "Keshraj", color: "#2F6230", in: ["hair-oil"], text: "Known as the 'king of hair' in Ayurveda — the hero of our Anti Hair Fall Oil." },
];

/* ---------------- FAQ ---------------- */
export const FAQ = [
  { q: "How do I place an order?", a: "Add products to your cart, tap Checkout, fill in your name and address and press “Send order on WhatsApp”. Your full order reaches us on WhatsApp — once you confirm, we share the payment details along with the shipping charges." },
  { q: "Which luxury soap should I choose?", a: "Rupa Veda for glow and dull skin, Sama Prabha for uneven tone and dark spots, Veda Clear for oily and acne-prone skin, and Hiranya Tejas — our premium luxury soap — for a rejuvenating golden ritual. Try the Skin Finder if you're unsure." },
  { q: "How do the combo offers work?", a: `Add any mix of our luxury soaps (Rupa Veda, Sama Prabha, Veda Clear) to your cart — ${comboSummary()}. ${FIXED_COMBOS.map((c) => `The ${c.name} (₹${c.price})`).join(" and ")} also apply automatically. The cart always picks the best price for you.` },
  { q: "Are the soaps suitable for sensitive skin?", a: "They're made with natural ingredients, but every skin is different. Please do a patch test on your inner arm 24 hours before first use. If you have a skin condition, consult your doctor." },
  { q: "How soon will I see results?", a: "Most customers notice softer skin from the first wash. Changes in tone and marks take regular use over a few weeks — Ayurvedic care works gently, not overnight." },
  { q: "How should I store my soap?", a: "Keep it on a dry, draining soap dish, away from running water and direct sunlight. A dry bar lasts much longer." },
  { q: "Do you make custom or bulk hampers?", a: "Yes — for weddings, haldi, baby showers, festivals and corporate gifting. Use the Hamper Builder on this page or message us with quantity, budget and date." },
  { q: "Do you deliver outside my city?", a: "Send us your pincode on WhatsApp and we'll confirm delivery time and charges. We've even sent a hamper all the way to California, USA!" },
];
