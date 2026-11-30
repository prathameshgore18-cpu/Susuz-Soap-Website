import { byId, COMBO_SOAPS, LUX_PACKS, FIXED_COMBOS } from "./data";

/*
  Works out the best price for a cart.
  items: { productId: qty }
  Returns:
    sub      – total at normal prices
    total    – total after combo offers
    saving   – sub - total
    applied  – list of combos used: { name, price, count, contents: [product names] }
    lines    – [{ id, q, amount }]
    count    – number of units
    luxCount – number of combo-eligible luxury soaps
*/
export function priceCart(items) {
  const lines = [];
  let sub = 0, count = 0;
  for (const [id, q] of Object.entries(items)) {
    const p = byId[id];
    if (!p || q <= 0) continue;
    lines.push({ id, q, amount: p.price * q });
    sub += p.price * q;
    count += q;
  }

  const applied = [];
  let comboCost = 0;     // what the customer pays for items inside combos
  let comboNormal = 0;   // what those same items cost normally

  /* 1. Fixed combos (Hair Care Duo, Face Care Combo) */
  for (const c of FIXED_COMBOS) {
    const sets = Math.min(...c.items.map((id) => items[id] || 0));
    if (sets > 0) {
      const normal = c.items.reduce((s, id) => s + byId[id].price, 0);
      if (normal > c.price) {
        applied.push({ name: c.name, price: c.price, count: sets, contents: c.items.map((id) => byId[id].name) });
        comboCost += c.price * sets;
        comboNormal += normal * sets;
      }
    }
  }

  /* 2. Luxury soap packs: any 2 / 3 / 5 of Rupa Veda, Sama Prabha, Veda Clear.
        Put the most expensive soaps into packs, find the cheapest mix of packs. */
  const units = [];
  for (const id of COMBO_SOAPS) for (let i = 0; i < (items[id] || 0); i++) units.push(byId[id]);
  units.sort((a, b) => b.price - a.price);
  const n = units.length;
  const luxCount = n;
  if (n >= 2) {
    const best = new Array(n + 1).fill(Infinity);
    const via = new Array(n + 1).fill(null);
    best[0] = 0;
    for (let k = 1; k <= n; k++) {
      for (const pk of LUX_PACKS) {
        if (pk.n <= k && best[k - pk.n] + pk.price < best[k]) { best[k] = best[k - pk.n] + pk.price; via[k] = pk; }
      }
    }
    // choose how many soaps go into packs (the rest are bought singly)
    let bestK = 0, bestTotal = units.reduce((s, u) => s + u.price, 0);
    for (let k = 2; k <= n; k++) {
      if (best[k] === Infinity) continue;
      const rest = units.slice(k).reduce((s, u) => s + u.price, 0);
      if (best[k] + rest < bestTotal) { bestTotal = best[k] + rest; bestK = k; }
    }
    if (bestK) {
      const packs = [];
      for (let k = bestK; k > 0; k -= via[k].n) packs.push(via[k]);
      packs.sort((a, b) => b.n - a.n);
      let idx = 0;
      for (const pk of packs) {
        const inPack = units.slice(idx, idx + pk.n);
        idx += pk.n;
        applied.push({ name: pk.name, price: pk.price, count: 1, contents: inPack.map((u) => u.name) });
        comboCost += pk.price;
        comboNormal += inPack.reduce((s, u) => s + u.price, 0);
      }
    }
  }

  const saving = comboNormal - comboCost;
  return { lines, sub, total: sub - saving, saving, applied, count, luxCount };
}

/* Which luxury-pack offer is the customer closest to? (for cart nudges) */
export function nextLuxuryOffer(luxCount) {
  if (luxCount <= 0) return null;
  const next = LUX_PACKS.find((p) => p.n > luxCount);
  if (!next) return null;
  return { need: next.n - luxCount, pack: next };
}
