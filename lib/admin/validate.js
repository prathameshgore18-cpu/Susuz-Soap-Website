/* Cleans and checks everything the admin panel sends before it is saved */
export const CATEGORY_IDS = ["premium", "luxury", "soap", "hair", "skin", "hamper"];
export const THEMES = ["gold", "saffron", "almond", "neem", "rose", "turmeric", "leaf", "maroon", "coffee", "aloe", "orange", "mint", "blue", "clay"];
const IMG = /^\/images\/[A-Za-z0-9/_.-]+\.(webp|jpe?g|png)$/;
const UPLOAD = /^public\/images\/uploads\/[a-z0-9-]{1,80}\.(webp|jpg)$/;
const SLUG = /^[a-z0-9-]{2,60}$/;

const str = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v, maxItems = 20, maxLen = 200) =>
  (Array.isArray(v) ? v : []).map((x) => str(x, maxLen)).filter(Boolean).slice(0, maxItems);
const money = (v) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < 0 || n > 1000000) throw new Error("Prices must be numbers between 0 and 10,00,000.");
  return n;
};

export function cleanCatalog(input) {
  if (!input || !Array.isArray(input.products)) throw new Error("Invalid catalog.");
  if (input.products.length > 300) throw new Error("Too many products.");
  const ids = new Set();
  const products = input.products.map((p, i) => {
    const id = str(p.id, 60);
    if (!SLUG.test(id)) throw new Error(`Product ${i + 1} has an invalid id.`);
    if (ids.has(id)) throw new Error(`Two products share the id "${id}".`);
    ids.add(id);
    const name = str(p.name, 80);
    if (!name) throw new Error(`Product ${i + 1} needs a name.`);
    const category = CATEGORY_IDS.includes(p.category) ? p.category : "soap";
    const out = {
      id, name,
      local: str(p.local, 60),
      category,
      theme: THEMES.includes(p.theme) ? p.theme : "maroon",
      tagline: str(p.tagline, 120),
      short: str(p.short, 240),
      price: money(p.price),
      size: str(p.size, 30),
      badge: str(p.badge, 30),
      images: list(p.images, 8, 200).filter((x) => IMG.test(x)),
      bestFor: list(p.bestFor),
      ingredients: list(p.ingredients, 30),
      benefits: list(p.benefits),
      freeFrom: list(p.freeFrom),
      story: str(p.story, 1200),
      howToUse: str(p.howToUse, 1200),
      hidden: !!p.hidden,
    };
    if (Array.isArray(p.includes)) out.includes = list(p.includes, 10, 60);
    for (const k of Object.keys(out)) {
      if (out[k] === "" || (Array.isArray(out[k]) && !out[k].length && k !== "images" && k !== "benefits" && k !== "ingredients")) delete out[k];
    }
    return out;
  });

  const luxPacks = (Array.isArray(input.luxPacks) ? input.luxPacks : []).slice(0, 6).map((o) => {
    const n = Math.round(Number(o.n));
    if (!(n >= 2 && n <= 20)) throw new Error("Combo soap count must be between 2 and 20.");
    const out = { n, price: money(o.price), name: str(o.name, 80) || `Any ${n} Luxury Soaps`, short: str(o.short, 40) || `${n} Soaps` };
    const badge = str(o.badge, 30);
    if (badge) out.badge = badge;
    return out;
  });

  const fixedCombos = (Array.isArray(input.fixedCombos) ? input.fixedCombos : []).slice(0, 10).map((c, i) => {
    const items = list(c.items, 5, 60).filter((id) => ids.has(id));
    if (items.length < 2) throw new Error(`Combo "${str(c.name) || i + 1}" needs at least 2 products.`);
    const out = { id: SLUG.test(str(c.id, 60)) ? str(c.id, 60) : `combo-${i + 1}`, name: str(c.name, 80) || "Combo", items, price: money(c.price), desc: str(c.desc, 160) };
    const image = str(c.image, 200);
    if (IMG.test(image)) out.image = image;
    return out;
  });

  const comboBanners = list(input.comboBanners, 8, 200).filter((x) => IMG.test(x));
  return { products, luxPacks, fixedCombos, comboBanners };
}

export function cleanFiles(files) {
  const arr = Array.isArray(files) ? files : [];
  if (arr.length > 12) throw new Error("Too many photos in one save — save in smaller batches.");
  let total = 0;
  return arr.map((f) => {
    const p = String(f.path || "");
    if (!UPLOAD.test(p)) throw new Error("Invalid photo name.");
    const buf = Buffer.from(String(f.base64 || ""), "base64");
    total += buf.length;
    if (!buf.length || buf.length > 1.5 * 1024 * 1024) throw new Error("Each photo must be under 1.5 MB.");
    const isWebp = buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP";
    const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
    if (!(p.endsWith(".webp") ? isWebp : isJpg)) throw new Error("Photos must be JPG or WebP images.");
    if (total > 3.8 * 1024 * 1024) throw new Error("Too many photos in one save — save, then add more.");
    return { path: p, base64: buf.toString("base64") };
  });
}
