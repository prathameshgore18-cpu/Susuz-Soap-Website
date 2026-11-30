/* =========================================================
   SASUZ — store settings & product catalogue
   Edit this file to change prices, phone number or product text.
   ========================================================= */

export const SITE = {
  name: "SASUZ",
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

/*
  price: selling price in ₹.
  images: first image is the main photo. Files live in /public/images.
*/
export const PRODUCTS = [
  /* ---------------- LUXURY AYURVEDIC SOAPS ---------------- */
  {
    id: "hiranya-tejas",
    name: "Hiranya Tejas",
    local: "हिरण्य तेज",
    category: "premium",
    theme: "gold",
    tagline: "Premium luxury soap · Swarna Bhasma",
    short: "Our most premium bar. Golden glow. Timeless you.",
    price: 349, size: "100 g",
    badge: "Premium Luxury",
    images: ["/images/products/hiranya-tejas.webp", "/images/gallery/suvarna-bhasma.webp"],
    bestFor: ["Mature skin", "Dull, tired skin", "A luxurious daily ritual"],
    ingredients: ["Swarna Bhasma (Gold)", "Red Wine Soap Base", "Herbal extracts"],
    benefits: ["Rejuvenates & revitalises skin", "Brightens the complexion", "Helps skin feel firmer", "Deep, lasting nourishment"],
    freeFrom: ["Sulphate free", "Paraben free", "No artificial colour", "Less foam, more natural"],
    story: "In Ayurveda, gold (Swarna) is revered as Rasayana — the ultimate rejuvenator. Hiranya Tejas blends a tiny, carefully measured amount of Suvarna Bhasma into a red wine soap base for a golden, radiant glow.",
    howToUse: "Wet skin, work up a gentle lather, massage in circles for 30–60 seconds and rinse. Use daily. Keep the bar dry between uses.",
  },
  {
    id: "rupaveda",
    name: "Rupa Veda",
    local: "रूपवेद",
    category: "luxury",
    theme: "saffron",
    tagline: "Kesar & Chandan",
    short: "For a radiant, glowing complexion",
    price: 199, size: "100 g",
    badge: "Bestseller",
    images: ["/images/products/rupaveda.webp", "/images/gallery/rupaveda-label.webp"],
    bestFor: ["Dull skin", "Festive glow", "Oily & dry skin"],
    ingredients: ["Kesar", "Chandan", "Kumkumadi Oil", "Multani Mitti", "Almond Oil", "Vitamin E", "Goat Milk base"],
    benefits: ["Brightens skin", "Nourishes skin", "Evens skin tone", "Makes skin soft & smooth"],
    freeFrom: ["Paraben free", "Sulphate free", "Silicone free", "Cruelty free"],
    story: "Made with real kesar and chandan with precious Kumkumadi oil in a creamy goat-milk base. Pureness of nature, pureness of your skin.",
    howToUse: "Apply on wet skin, gently massage to create a lather and rinse thoroughly. For best results, use daily.",
  },
  {
    id: "samaprabha",
    name: "Sama Prabha",
    local: "समप्रभा",
    category: "luxury",
    theme: "almond",
    tagline: "Even Toner",
    short: "For dark spots, uneven tone & pigmentation",
    price: 179, size: "100 g",
    badge: "Customer favourite",
    images: ["/images/products/samaprabha.webp", "/images/gallery/samaprabha-label.webp"],
    bestFor: ["Uneven skin tone", "Dark spots & marks", "Pigmentation"],
    ingredients: ["Chandan", "Lodhra", "Manjishta", "Yashtimadhu", "Almond Oil", "Vitamin E", "Red Wine base"],
    benefits: ["Brightens skin", "Nourishes skin", "Evens skin tone", "Makes skin soft & smooth"],
    freeFrom: ["Suitable for all skin types", "For external use only"],
    story: "डार्क सर्कल्स और डार्क स्पॉट्स से परेशान? Lodhra, Manjishta and Yashtimadhu — Ayurveda's classic complexion herbs — come together in one gentle even-toner bar.",
    howToUse: "Apply on wet skin, gently massage to create a lather and rinse thoroughly. Use daily; changes in tone show with regular use over a few weeks.",
  },
  {
    id: "vedaclear",
    name: "Veda Clear",
    local: "वेदक्लियर",
    category: "luxury",
    theme: "neem",
    tagline: "Anti-Acne",
    short: "For acne-prone & oily skin",
    price: 169, size: "100 g",
    badge: "Clear skin",
    images: ["/images/products/vedaclear.webp", "/images/gallery/vedaclear-label.webp"],
    bestFor: ["Pimples & breakouts", "Oily skin", "Body acne"],
    ingredients: ["Aloe Vera Gel base", "Neem", "Tulsi", "Multani Mitti", "Manjishta", "Vitamin E", "Goat Milk base"],
    benefits: ["Gentle deep cleansing", "Helps keep breakouts in check", "Controls excess oil", "Suitable for daily use"],
    freeFrom: ["Paraben free", "Sulphate free", "Silicone free"],
    story: "Keep your skin clean and clear with the goodness of Ayurveda. Neem, tulsi and multani mitti in a soothing aloe-vera base.",
    howToUse: "Wet skin, gently massage with the soap and rinse well. Use daily, morning and night. Do not scrub active pimples.",
  },

  /* ---------------- EVERYDAY AYURVEDIC SOAPS ---------------- */
  { id: "neem-soap", name: "Neem Soap", local: "नीम", category: "soap", theme: "neem", tagline: "Purify & protect", short: "Purifies skin · Helps prevent breakouts · Cleanses gently", price: 111, size: "Bar", images: ["/images/products/neem-soap.webp"], benefits: ["Purifies skin", "Helps prevent breakouts", "Cleanses gently"], ingredients: ["Neem"], howToUse: "Use daily on wet skin, lather and rinse." },
  { id: "coffee-soap", name: "Coffee Soap", local: "कॉफी", category: "soap", theme: "coffee", tagline: "Wake-up fresh", short: "Brightens skin · Refreshes skin · Cleanses gently", price: 111, size: "Bar", images: ["/images/products/coffee-soap.webp"], benefits: ["Brightens skin", "Refreshes skin", "Cleanses gently"], ingredients: ["Coffee"], howToUse: "Massage gently on wet skin — great as a morning bath soap." },
  { id: "rose-soap", name: "Rose Soap", local: "गुलाब", category: "soap", theme: "rose", tagline: "Soft, rosy care", short: "Clearer skin · Healthier skin · Gentle rose fragrance", price: 111, size: "Bar", images: ["/images/products/rose-soap.webp"], benefits: ["Clearer-looking skin", "Healthier skin", "Gentle rose fragrance"], ingredients: ["Rose"], howToUse: "Use daily on wet skin, lather and rinse." },
  { id: "aloe-vera-soap", name: "Aloe Vera Soap", local: "कोरफड", category: "soap", theme: "aloe", tagline: "Calm & moisturise", short: "Moisturises skin · Soothes irritation · Natural care", price: 111, size: "Bar", images: ["/images/products/aloe-vera-soap.webp"], benefits: ["Moisturises skin", "Soothes irritation", "Natural care"], ingredients: ["Aloe Vera"], howToUse: "Ideal for dry or sensitive skin. Use daily." },
  { id: "dtan-soap", name: "D-Tan Soap", local: "डी-टॅन", category: "soap", theme: "orange", tagline: "Goodbye, tan", short: "Removes tan · Brightens skin · Evens skin tone", price: 131, size: "Bar", images: ["/images/products/dtan-soap.webp"], benefits: ["Helps remove tan", "Brightens skin", "Evens skin tone"], ingredients: ["Orange", "Herbal extracts"], howToUse: "Use after sun exposure and daily for even-looking skin." },
  { id: "menthol-soap", name: "Menthol Soap", local: "मेंथॉल", category: "soap", theme: "mint", tagline: "Instant cooling", short: "Instant cooling · Refreshes skin · Cleanses gently", price: 111, size: "Bar", images: ["/images/products/menthol-soap.webp"], benefits: ["Instant cooling", "Refreshes skin", "Cleanses gently"], ingredients: ["Menthol", "Mint"], howToUse: "Perfect for hot summer days and after workouts." },
  { id: "ubtan-soap", name: "Ubtan Soap", local: "उटणे", category: "soap", theme: "turmeric", tagline: "The festive bath", short: "Traditional ubtan goodness in a bar", price: 99, size: "Bar", images: [], benefits: ["Traditional abhyanga-snan ritual", "Fresh, bright-looking skin"], ingredients: ["Traditional ubtan blend"], howToUse: "Use like a regular soap — lovely for the Diwali first bath." },

  /* ---------------- HAIR CARE ---------------- */
  {
    id: "hair-oil", name: "Anti Hair Fall Oil", local: "केश तेल", category: "hair", theme: "leaf",
    tagline: "Ayurvedic hair oil", short: "A nourishing blend of time-tested Ayurvedic herbs",
    price: 299, size: "100 ml", badge: "New launch",
    images: ["/images/products/hair-oil.webp", "/images/gallery/hair-oil-lifestyle.webp", "/images/gallery/hair-oil-ingredients.webp", "/images/gallery/hair-oil-navratri.webp"],
    ingredients: ["Keshraj (Bhringraj)", "Jaswand (Hibiscus)", "Vatjata", "Curry leaves", "Bramhi", "Yashti", "Kumari", "Amalaki"],
    benefits: ["Helps reduce hair fall", "Nourishes scalp and roots", "Stronger, healthier-looking hair"],
    howToUse: "Massage into the scalp, leave for at least an hour or overnight, then wash with Sasuz Anti Hair Fall Shampoo.",
  },
  {
    id: "shampoo", name: "Anti Hair Fall Shampoo", local: "शॅम्पू", category: "hair", theme: "blue",
    tagline: "Ayurvedic shampoo", short: "Strengthens roots · Reduces hair fall · Nourishes scalp",
    price: 349, size: "120 ml",
    images: ["/images/products/shampoo.webp", "/images/gallery/shampoo-label.webp"],
    ingredients: ["Triphala", "Ritha", "Shikakai", "Rice water", "Kumari", "Jaswand"],
    benefits: ["Strengthens hair roots", "Reduces hair fall", "Nourishes scalp"],
    howToUse: "Take a small amount, apply to wet hair, gently massage into scalp and hair. Rinse thoroughly. Avoid contact with eyes.",
  },

  /* ---------------- SKIN & LIP CARE ---------------- */
  {
    id: "neem-facewash", name: "Neem Face Wash", local: "नीम फेस वॉश", category: "skin", theme: "neem",
    tagline: "Neem & Tulsi", short: "Goodness of neem & tulsi · Helps control acne · Deeply cleanses",
    price: 199, size: "120 ml",
    images: ["/images/products/neem-facewash.webp", "/images/gallery/neem-facewash-label.webp"],
    ingredients: ["Neem extract", "Tulsi extract", "Mild natural cleansers", "Botanical extracts"],
    benefits: ["Goodness of neem & tulsi", "Helps control acne", "Deeply cleanses skin"],
    howToUse: "Take a small amount, apply on wet face, massage gently in circular motions and rinse. Use twice daily. Avoid contact with eyes.",
  },
  {
    id: "lychee-lip-balm", name: "Lychee Lip Balm", local: "लिप बाम", category: "skin", theme: "rose",
    tagline: "Soft, juicy lips", short: "Everyday lip care with a lychee twist",
    price: 99, size: "Tin", images: [],
    benefits: ["Keeps lips soft", "Light lychee flavour"], ingredients: ["Natural butters & oils"],
    howToUse: "Apply on lips whenever they feel dry.",
  },

  /* ---------------- GIFT HAMPERS ---------------- */
  {
    id: "festive-hamper", name: "Luxurious Festive Hamper", local: "भेट हॅम्पर", category: "hamper", theme: "maroon",
    tagline: "A perfect gift for Padwa", short: "Ubtan · Ubtan soap · Abhyanga oil · Diyas · Gift box",
    price: 649, size: "Gift box", badge: "Gift ready",
    images: [],
    benefits: ["Traditional Ayurvedic care", "Premium handcrafted products", "Beautifully curated & gift-wrapped"], ingredients: [],
    howToUse: "Arrives gift-wrapped. Add a personal note at checkout.",
  },
];

// Shown together in the "Luxury Soaps" showcase (premium first)
export const LUXURY = PRODUCTS.filter((p) => p.category === "premium" || p.category === "luxury");
// Soaps that count towards the "any 2 / 3 / 5 luxury soaps" combos
export const COMBO_SOAPS = PRODUCTS.filter((p) => p.category === "luxury").map((p) => p.id);

/* ---------------- SPECIAL COMBO OFFERS ----------------
   Applied automatically in the cart.
   - LUX_PACKS: any mix of Rupa Veda, Sama Prabha, Veda Clear
   - FIXED_COMBOS: specific products bought together            */
export const LUX_PACKS = [
  { n: 2, price: 299, name: "Any 2 Luxury Soaps", short: "Luxury Duo" },
  { n: 3, price: 449, name: "Any 3 Luxury Soaps", short: "Luxury Trio", badge: "Most popular" },
  { n: 5, price: 659, name: "Family Pack — Any 5 Luxury Soaps", short: "Family Pack", badge: "Best value" },
];
export const FIXED_COMBOS = [
  { id: "hair-duo", name: "Hair Care Duo", items: ["hair-oil", "shampoo"], price: 599, desc: "Anti Hair Fall Oil + Anti Hair Fall Shampoo", image: "/images/gallery/hair-oil-lifestyle.webp" },
  { id: "face-care", name: "Face Care Combo", items: ["neem-facewash", "neem-soap"], price: 249, desc: "Neem Face Wash + Neem Soap", image: "/images/products/neem-facewash.webp" },
];
export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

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
  { q: "How do the combo offers work?", a: "Add any mix of Rupa Veda, Sama Prabha and Veda Clear to your cart — 2 soaps for ₹299, 3 for ₹449, or 5 for ₹659. The Hair Care Duo (₹599) and Face Care Combo (₹249) also apply automatically. The cart always picks the best price for you." },
  { q: "Are the soaps suitable for sensitive skin?", a: "They're made with natural ingredients, but every skin is different. Please do a patch test on your inner arm 24 hours before first use. If you have a skin condition, consult your doctor." },
  { q: "How soon will I see results?", a: "Most customers notice softer skin from the first wash. Changes in tone and marks take regular use over a few weeks — Ayurvedic care works gently, not overnight." },
  { q: "How should I store my soap?", a: "Keep it on a dry, draining soap dish, away from running water and direct sunlight. A dry bar lasts much longer." },
  { q: "Do you make custom or bulk hampers?", a: "Yes — for weddings, haldi, baby showers, festivals and corporate gifting. Use the Hamper Builder on this page or message us with quantity, budget and date." },
  { q: "Do you deliver outside my city?", a: "Send us your pincode on WhatsApp and we'll confirm delivery time and charges. We've even sent a hamper all the way to California, USA!" },
];
