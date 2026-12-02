"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { METHOD, SOURCE, rupees, todayIST } from "./OrderForm";
import { CAT_NAME } from "./shared";

/* ---------------- helpers ---------------- */
const SOURCE_LABEL = Object.fromEntries(SOURCE);
const METHOD_LABEL = Object.fromEntries(METHOD);
const num = (n) => Math.round(n || 0).toLocaleString("en-IN");
const DAY = 864e5;
const toMs = (d) => Date.parse(d + "T00:00:00Z");
const toDay = (ms) => new Date(ms).toISOString().slice(0, 10);
const addDays = (d, n) => toDay(toMs(d) + n * DAY);
const daysBetween = (a, b) => Math.round((toMs(b) - toMs(a)) / DAY) + 1;
const fmtDay = (d, opts = { day: "numeric", month: "short" }) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", opts);
const fmtMonth = (m, long) => new Date(m + "-01T00:00:00").toLocaleDateString("en-IN", { month: long ? "long" : "short", year: long ? "numeric" : "2-digit" });
const short = (v) => (v >= 1e7 ? `₹${+(v / 1e7).toFixed(1)}Cr` : v >= 1e5 ? `₹${+(v / 1e5).toFixed(1)}L` : v >= 1e3 ? `₹${+(v / 1e3).toFixed(1)}k` : `₹${Math.round(v)}`);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const lastOfMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const RANGES = [["7d", "Last 7 days"], ["month", "This month"], ["last", "Last month"], ["3m", "3 months"], ["fy", "This FY"], ["all", "All time"], ["custom", "Custom"]];

/* period + the same-length period just before it (for ▲▼ comparisons) */
function periodOf(key, custom, firstOrderDay) {
  const t = todayIST();
  const [y, m, d] = t.split("-").map(Number);
  const ym = (yy, mm) => `${yy}-${String(mm).padStart(2, "0")}`;
  const monthBack = (n) => { let yy = y, mm = m - n; while (mm < 1) { mm += 12; yy--; } return [yy, mm]; };
  let from, to, prevFrom, prevTo, label;
  switch (key) {
    case "7d": from = addDays(t, -6); to = t; label = "Last 7 days"; break;
    case "month": {
      from = `${ym(y, m)}-01`; to = t; label = "This month";
      const [py, pm] = monthBack(1); prevFrom = `${ym(py, pm)}-01`; prevTo = `${ym(py, pm)}-${String(Math.min(d, lastOfMonth(py, pm))).padStart(2, "0")}`;
      break;
    }
    case "last": {
      const [ly, lm] = monthBack(1); from = `${ym(ly, lm)}-01`; to = `${ym(ly, lm)}-${lastOfMonth(ly, lm)}`; label = fmtMonth(ym(ly, lm), true);
      const [py, pm] = monthBack(2); prevFrom = `${ym(py, pm)}-01`; prevTo = `${ym(py, pm)}-${lastOfMonth(py, pm)}`;
      break;
    }
    case "3m": { const [fy, fm] = monthBack(2); from = `${ym(fy, fm)}-01`; to = t; label = "Last 3 months"; break; }
    case "fy": {
      const fy = m >= 4 ? y : y - 1; from = `${fy}-04-01`; to = t; label = `FY ${fy}–${String(fy + 1).slice(2)}`;
      prevFrom = `${fy - 1}-04-01`; prevTo = addDays(t, -(daysBetween(`${fy - 1}-04-01`, `${fy}-04-01`) - 1));
      break;
    }
    case "custom": {
      from = custom.from || addDays(t, -29); to = custom.to || t;
      if (from > to) [from, to] = [to, from];
      label = `${fmtDay(from, { day: "numeric", month: "short", year: "numeric" })} – ${fmtDay(to, { day: "numeric", month: "short", year: "numeric" })}`;
      break;
    }
    default: from = firstOrderDay || t; to = t; label = "All time";
  }
  if (key !== "all" && !prevFrom) { const len = daysBetween(from, to); prevTo = addDays(from, -1); prevFrom = addDays(prevTo, -(len - 1)); }
  return { from, to, prevFrom, prevTo, label, days: daysBetween(from, to) };
}

/* group days into buckets: daily (≤ 35 days), weekly (≤ 120 days), else monthly */
function bucketsFor(from, to) {
  const len = daysBetween(from, to);
  const unit = len <= 35 ? "day" : len <= 120 ? "week" : "month";
  const list = [];
  if (unit === "day") for (let i = 0; i < len; i++) { const d = addDays(from, i); list.push({ start: d, end: d, label: fmtDay(d, { weekday: "short", day: "numeric", month: "short" }), tick: fmtDay(d) }); }
  else if (unit === "week") for (let d = from; d <= to; d = addDays(d, 7)) { const e = addDays(d, 6) > to ? to : addDays(d, 6); list.push({ start: d, end: e, label: `${fmtDay(d)} – ${fmtDay(e)}`, tick: fmtDay(d) }); }
  else {
    let [y, m] = from.split("-").map(Number);
    for (let g = 0; g < 240; g++) {
      const k = `${y}-${String(m).padStart(2, "0")}`;
      const s = g === 0 ? from : `${k}-01`;
      const e = `${k}-${lastOfMonth(y, m)}` > to ? to : `${k}-${lastOfMonth(y, m)}`;
      const partial = e === todayIST() && e < `${k}-${lastOfMonth(y, m)}`;
      list.push({ start: s, end: e, label: fmtMonth(k, true) + (partial ? " (so far)" : ""), tick: fmtMonth(k) });
      if (e >= to) break;
      m++; if (m > 12) { m = 1; y++; }
    }
  }
  return { unit, list };
}

const live = (o) => o.status !== "cancelled";
const itemsOf = (o) => o.items.reduce((s, it) => s + it.qty, 0);
const custKey = (o) => (o.customer?.phone || "").replace(/\D/g, "").slice(-10) || (o.customer?.name || "").trim().toLowerCase();

function summarise(orders) {
  const L = orders.filter(live);
  const sales = L.reduce((s, o) => s + o.total, 0);
  const received = L.reduce((s, o) => s + (o.received || 0), 0);
  return { orders: L.length, sales, received, due: sales - received, avg: L.length ? sales / L.length : 0, items: L.reduce((s, o) => s + itemsOf(o), 0), cancelled: orders.length - L.length };
}

/* ---------------- small UI pieces ---------------- */
function Delta({ now, before, money: isMoney }) {
  if (before == null) return null;
  if (!before && !now) return <span className="sr-delta">—</span>;
  if (!before) return <span className="sr-delta is-up">▲ new</span>;
  const p = Math.round(((now - before) / before) * 100);
  const cls = p > 0 ? "is-up" : p < 0 ? "is-down" : "";
  return <span className={`sr-delta ${cls}`} title={`Before: ${isMoney ? rupees(before) : num(before)}`}>{p > 0 ? "▲" : p < 0 ? "▼" : "="} {Math.abs(p)}%</span>;
}

function Spark({ values }) {
  if (values.length < 2) return null;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${30 - (v / max) * 28}`).join(" ");
  return (
    <svg className="sr-spark" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,32 ${pts} 100,32`} className="sr-spark__area" />
      <polyline points={pts} className="sr-spark__line" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Meter({ value, max }) {
  const p = max ? Math.min(100, (value / max) * 100) : 0;
  return <div className="sr-meter" role="img" aria-label={`${Math.round(p)}%`}><i style={{ width: `${p}%` }} /></div>;
}

/* sales trend: this period (maroon) with the previous period behind it (gray) */
function TrendChart({ points, hasPrev, unit }) {
  const wrap = useRef(null);
  const [w, setW] = useState(700);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 230, padL = 52, padR = 28, padT = 12, padB = 28;
  const max = Math.max(1, ...points.map((p) => Math.max(p.value, hasPrev ? p.prev : 0)));
  const mag = Math.pow(10, Math.floor(Math.log10(max)));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => max / s <= 4) || mag * 10;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const n = points.length;
  const x = (i) => padL + (n === 1 ? (w - padL - padR) / 2 : (i / (n - 1)) * (w - padL - padR));
  const y = (v) => padT + (1 - v / top) * (H - padT - padB);
  const line = (key) => points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");
  const area = `${line("value")}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((w - padL) / 64))));
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.touches?.[0]?.clientX ?? e.clientX) - r.left) * (w / r.width);
    const i = Math.round(((px - padL) / (w - padL - padR)) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  };
  const h = hover != null ? points[hover] : null;
  return (
    <div className="sr-trend" ref={wrap}>
      <div className="sr-legend">
        <span><i className="sr-key sr-key--now" />This period</span>
        {hasPrev && <span><i className="sr-key sr-key--prev" />Previous period</span>}
        <span className="sr-legend__unit">per {unit}</span>
      </div>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} onTouchStart={onMove} onTouchMove={onMove} role="img" aria-label="Sales over time">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} className="sr-grid" />
            <text x={padL - 8} y={y(t) + 4} className="sr-axis" textAnchor="end">{short(t)}</text>
          </g>
        ))}
        {points.map((p, i) => ((n - 1 - i) % every === 0 ? <text key={i} x={x(i)} y={H - 8} className="sr-axis" textAnchor={i === n - 1 && n > 1 ? "end" : i === 0 ? "start" : "middle"} dx={i === n - 1 && n > 1 ? 8 : 0}>{p.tick}</text> : null))}
        {hasPrev && <path d={line("prev")} className="sr-line sr-line--prev" />}
        <path d={area} className="sr-area" />
        <path d={line("value")} className="sr-line" />
        {n <= 40 && points.map((p, i) => p.value > 0 && <circle key={i} cx={x(i)} cy={y(p.value)} r={3} className="sr-dot" />)}
        {h && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} className="sr-cross" />
            {hasPrev && <circle cx={x(hover)} cy={y(h.prev)} r={5} className="sr-dot sr-dot--prev sr-dot--on" />}
            <circle cx={x(hover)} cy={y(h.value)} r={5.5} className="sr-dot sr-dot--on" />
          </g>
        )}
      </svg>
      {h && (
        <div className="sr-tip" style={{ left: `${Math.min(Math.max(x(hover) / w * 100, 14), 86)}%` }}>
          <b>{h.label}</b>
          <div><i className="sr-key sr-key--now" />{rupees(h.value)} · {h.orders} order{h.orders === 1 ? "" : "s"}</div>
          {hasPrev && <div className="sr-tip__prev"><i className="sr-key sr-key--prev" />Before: {rupees(h.prev)}</div>}
        </div>
      )}
    </div>
  );
}

function BarList({ rows, total, money: isMoney = true, empty = "Nothing in this period" }) {
  if (!rows.length) return <p className="adm-muted sr-empty">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="sr-bars">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="sr-bars__row"><span>{r.name}</span><b>{isMoney ? rupees(r.value) : num(r.value)}<small> · {pct(r.value, total)}%</small></b></div>
          <div className="sr-bars__track"><i style={{ width: `${Math.max(1.5, (r.value / max) * 100)}%` }} /></div>
          {r.note && <small className="sr-bars__note">{r.note}</small>}
        </li>
      ))}
    </ul>
  );
}

function SortTable({ cols, rows, initial, empty, foot }) {
  const [sort, setSort] = useState(initial);
  const sorted = useMemo(() => {
    const c = cols.find((x) => x.key === sort.key);
    if (!c) return rows;
    const get = c.sort || ((r) => r[c.key]);
    return [...rows].sort((a, b) => { const A = get(a), B = get(b); return (A > B ? 1 : A < B ? -1 : 0) * (sort.dir === "asc" ? 1 : -1); });
  }, [rows, sort, cols]);
  if (!rows.length) return <p className="adm-muted sr-empty">{empty}</p>;
  return (
    <div className="sr-tablewrap">
      <table className="sr-table">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c.key} className={c.num ? "is-num" : ""} aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                <button type="button" onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key && s.dir === "desc" ? "asc" : "desc" }))}>
                  {c.label}{sort.key === c.key ? (sort.dir === "asc" ? " ↑" : " ↓") : ""}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r, i) => (
            <tr key={r.id || r.name || i}>
              {cols.map((c) => <td key={c.key} className={c.num ? "is-num" : ""}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
        {foot && <tfoot><tr>{cols.map((c) => <td key={c.key} className={c.num ? "is-num" : ""}>{foot[c.key] ?? ""}</td>)}</tr></tfoot>}
      </table>
    </div>
  );
}

/* ---------------- the report ---------------- */
export default function SalesReport({ orders, products, range, setRange, custom, setCustom, goToOrders }) {
  const catOf = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p.category])), [products]);
  const firstDay = useMemo(() => orders.reduce((m, o) => (o.date < m ? o.date : m), todayIST()), [orders]);
  const P = periodOf(range, custom, firstDay);
  const inP = orders.filter((o) => o.date >= P.from && o.date <= P.to);
  const inPrev = P.prevFrom ? orders.filter((o) => o.date >= P.prevFrom && o.date <= P.prevTo) : null;
  const now = summarise(inP);
  const prev = inPrev ? summarise(inPrev) : null;
  const L = inP.filter(live);

  // trend
  const { unit, list } = bucketsFor(P.from, P.to);
  const prevShift = P.prevFrom ? toMs(P.from) - toMs(P.prevFrom) : 0;
  const points = list.map((b) => {
    const os = L.filter((o) => o.date >= b.start && o.date <= b.end);
    const ps = P.prevFrom ? orders.filter((o) => live(o) && toMs(o.date) + prevShift >= toMs(b.start) && toMs(o.date) + prevShift <= toMs(b.end) && o.date >= P.prevFrom && o.date <= P.prevTo) : [];
    return { ...b, value: os.reduce((s, o) => s + o.total, 0), orders: os.length, prev: ps.reduce((s, o) => s + o.total, 0) };
  });

  // products
  const prodMap = {};
  L.forEach((o) => o.items.forEach((it) => {
    const k = it.id || `x:${it.name}`;
    const p = (prodMap[k] ||= { id: k, name: it.name, qty: 0, value: 0, orders: new Set(), cat: catOf[it.id] });
    p.qty += it.qty; p.value += it.qty * it.price; p.orders.add(o.id);
  }));
  const prodRows = Object.values(prodMap).map((p) => ({ ...p, orders: p.orders.size }));
  const itemSales = prodRows.reduce((s, p) => s + p.value, 0);

  // categories
  const catMap = {};
  prodRows.forEach((p) => { const k = p.cat ? CAT_NAME[p.cat] || p.cat : "Other items"; catMap[k] = (catMap[k] || 0) + p.value; });
  const catRows = Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  // customers
  const allByCust = {};
  orders.filter(live).forEach((o) => { const k = custKey(o); if (k) (allByCust[k] ||= []).push(o); });
  const custMap = {};
  L.forEach((o) => {
    const k = custKey(o);
    if (!k) return;
    const c = (custMap[k] ||= { id: k, name: o.customer?.name || o.customer?.phone || "Customer", phone: o.customer?.phone || "", city: o.customer?.city || "", orders: 0, value: 0, last: o.date });
    c.orders++; c.value += o.total; if (o.date > c.last) c.last = o.date;
  });
  const custRows = Object.values(custMap);
  const returning = custRows.filter((c) => (allByCust[c.id] || []).some((o) => o.date < P.from)).length;
  const repeatInPeriod = custRows.filter((c) => c.orders > 1).length;

  // sources, cities, payment
  const group = (fn) => { const m = {}; L.forEach((o) => { const k = fn(o); if (k) m[k] = (m[k] || 0) + o.total; }); return Object.entries(m).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value); };
  const srcRows = group((o) => SOURCE_LABEL[o.source] || o.source);
  const cityRows = group((o) => { const c = (o.customer?.city || "").trim(); return c ? c[0].toUpperCase() + c.slice(1).toLowerCase() : "Not entered"; }).slice(0, 8);
  const payRows = (() => { const m = {}; L.forEach((o) => { if (o.received > 0) { const k = METHOD_LABEL[o.method] || o.method; m[k] = (m[k] || 0) + o.received; } }); return Object.entries(m).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value); })();

  // weekday pattern (average sales per weekday in the period)
  const wd = WEEKDAYS.map(() => ({ sales: 0, days: 0, orders: 0 }));
  for (let i = 0; i < P.days; i++) { const d = addDays(P.from, i); wd[(new Date(d + "T00:00:00Z").getUTCDay() + 6) % 7].days++; }
  L.forEach((o) => { const k = (new Date(o.date + "T00:00:00Z").getUTCDay() + 6) % 7; wd[k].sales += o.total; wd[k].orders++; });
  const wdAvg = wd.map((x) => (x.days ? x.sales / x.days : 0));
  const bestWd = wdAvg.indexOf(Math.max(...wdAvg));

  // month by month (all orders, newest first)
  const monthRows = (() => {
    const m = {};
    orders.filter(live).forEach((o) => { const k = o.date.slice(0, 7); const r = (m[k] ||= { id: k, month: k, orders: 0, sales: 0, received: 0, items: 0 }); r.orders++; r.sales += o.total; r.received += o.received || 0; r.items += itemsOf(o); });
    const rows = Object.values(m).sort((a, b) => (a.month < b.month ? -1 : 1));
    const thisMonth = todayIST().slice(0, 7);
    rows.forEach((r, i) => {
      r.partial = r.month === thisMonth;
      r.change = i && !r.partial ? (rows[i - 1].sales ? Math.round(((r.sales - rows[i - 1].sales) / rows[i - 1].sales) * 100) : null) : null;
    });
    return rows.reverse();
  })();

  // highlights
  const hi = [];
  if (now.orders) {
    const bestBucket = points.reduce((a, b) => (b.value > a.value ? b : a), points[0]);
    if (prev && prev.sales) {
      const ch = Math.round(((now.sales - prev.sales) / prev.sales) * 100);
      hi.push({ icon: ch >= 0 ? "📈" : "📉", text: <>Sales are <b>{ch >= 0 ? "up" : "down"} {Math.abs(ch)}%</b> compared with the previous period ({rupees(prev.sales)} → {rupees(now.sales)}).</> });
    }
    const topP = [...prodRows].sort((a, b) => b.value - a.value)[0];
    if (topP) hi.push({ icon: "🏆", text: <><b>{topP.name}</b> is the best seller: {rupees(topP.value)} from {num(topP.qty)} sold — {pct(topP.value, itemSales)}% of product sales.</> });
    if (bestBucket?.value) hi.push({ icon: "⭐", text: <>Best {unit}: <b>{bestBucket.label}</b> with {rupees(bestBucket.value)} from {bestBucket.orders} order{bestBucket.orders === 1 ? "" : "s"}.</> });
    if (srcRows[0]) hi.push({ icon: "📣", text: <><b>{srcRows[0].name}</b> brings the most sales: {pct(srcRows[0].value, now.sales)}% of the total.</> });
    if (P.days >= 14 && wdAvg[bestWd] > 0) hi.push({ icon: "📅", text: <><b>{["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"][bestWd]}</b> sell the most on average ({rupees(Math.round(wdAvg[bestWd]))} a day).</> });
    if (now.due > 0) hi.push({ icon: "⏳", text: <><b>{rupees(now.due)}</b> is still to collect from {inP.filter((o) => live(o) && o.payment !== "paid").length} unpaid order{inP.filter((o) => live(o) && o.payment !== "paid").length === 1 ? "" : "s"}.</>, action: { label: "See unpaid orders", fn: () => goToOrders({ pay: "pending" }) } });
    if (returning) hi.push({ icon: "💛", text: <><b>{returning}</b> customer{returning === 1 ? "" : "s"} came back after ordering before{custRows.length ? ` (${pct(returning, custRows.length)}% of buyers)` : ""}.</> });
  }

  // right now (all orders, not just this period)
  const toPack = orders.filter((o) => o.status === "new").length;
  const toShip = orders.filter((o) => o.status === "packed").length;
  const onWay = orders.filter((o) => o.status === "shipped").length;
  const dueAll = orders.filter((o) => live(o) && o.payment !== "paid").reduce((s, o) => s + Math.max(0, o.total - (o.received || 0)), 0);

  return (
    <div className="sr">
      <div className="sr-period">
        <div className="vs-range ord-range" role="tablist" aria-label="Period">
          {RANGES.map(([k, l]) => <button key={k} role="tab" aria-selected={range === k} className={range === k ? "is-on" : ""} onClick={() => setRange(k)}>{l}</button>)}
        </div>
        {range === "custom" && (
          <div className="sr-custom">
            <label>From <input type="date" value={custom.from || P.from} max={todayIST()} onChange={(e) => setCustom({ ...custom, from: e.target.value })} /></label>
            <label>To <input type="date" value={custom.to || P.to} max={todayIST()} onChange={(e) => setCustom({ ...custom, to: e.target.value })} /></label>
          </div>
        )}
        <p className="adm-muted sr-period__label">{P.label}{range !== "all" && range !== "custom" ? ` · ${fmtDay(P.from)} – ${fmtDay(P.to)}` : ""}{prev ? ` · compared with ${fmtDay(P.prevFrom)} – ${fmtDay(P.prevTo)}` : ""}</p>
      </div>

      <div className="sr-now">
        <button type="button" onClick={() => goToOrders({ status: "new" })}><b>{toPack}</b><span>to pack</span></button>
        <button type="button" onClick={() => goToOrders({ status: "packed" })}><b>{toShip}</b><span>to ship</span></button>
        <button type="button" onClick={() => goToOrders({ status: "shipped" })}><b>{onWay}</b><span>on the way</span></button>
        <button type="button" className={dueAll ? "is-due" : ""} onClick={() => goToOrders({ pay: "pending" })}><b>{short(dueAll)}</b><span>to collect</span></button>
      </div>

      <div className="sr-kpis">
        <div className="sr-hero">
          <span className="sr-label">Sales</span>
          <b className="sr-hero__value">{rupees(now.sales)}</b>
          <span className="sr-sub"><Delta now={now.sales} before={prev?.sales} money />{prev && <small>vs {rupees(prev.sales)} before</small>}</span>
          <Spark values={points.map((p) => p.value)} />
        </div>
        <div className="sr-kpi"><span className="sr-label">Orders</span><b>{num(now.orders)}</b><span className="sr-sub"><Delta now={now.orders} before={prev?.orders} />{now.cancelled ? <small>{now.cancelled} cancelled</small> : null}</span></div>
        <div className="sr-kpi"><span className="sr-label">Average order</span><b>{rupees(Math.round(now.avg))}</b><span className="sr-sub"><Delta now={now.avg} before={prev?.avg} money /></span></div>
        <div className="sr-kpi"><span className="sr-label">Items sold</span><b>{num(now.items)}</b><span className="sr-sub"><Delta now={now.items} before={prev?.items} />{now.orders ? <small>{(now.items / now.orders).toFixed(1)} per order</small> : null}</span></div>
        <div className="sr-kpi sr-kpi--wide">
          <span className="sr-label">Money collected</span>
          <b>{rupees(now.received)} <small>of {rupees(now.sales)}</small></b>
          <Meter value={now.received} max={now.sales} />
          <span className="sr-sub"><small>{pct(now.received, now.sales)}% collected{now.due > 0 ? ` · ${rupees(now.due)} pending` : ""}</small></span>
        </div>
        <div className="sr-kpi"><span className="sr-label">Customers</span><b>{num(custRows.length)}</b><span className="sr-sub"><small>{returning} returning · {repeatInPeriod} ordered 2+ times</small></span></div>
      </div>

      {!now.orders ? (
        <section className="vs-card sr-nodata">
          <h3>No orders in this period</h3>
          <p className="adm-muted">Pick another period above, or add orders in the Orders view.</p>
        </section>
      ) : (
        <>
          <div className="sr-row sr-row--trend">
            <section className="vs-card">
              <h3>Sales trend</h3>
              <TrendChart points={points} hasPrev={!!prev} unit={unit} />
            </section>
            <section className="vs-card sr-hi">
              <h3>Highlights</h3>
              <ul>
                {hi.map((h, i) => (
                  <li key={i}><span aria-hidden="true">{h.icon}</span><p>{h.text}{h.action && <> <button type="button" className="adm-link" onClick={h.action.fn}>{h.action.label}</button></>}</p></li>
                ))}
              </ul>
            </section>
          </div>

          <section className="vs-card">
            <h3>Products</h3>
            <SortTable
              initial={{ key: "value", dir: "desc" }}
              empty="No products sold in this period"
              rows={prodRows}
              cols={[
                { key: "name", label: "Product", render: (r) => <span className="sr-prod">{r.name}{r.cat && <small>{CAT_NAME[r.cat] || r.cat}</small>}</span> },
                { key: "qty", label: "Sold", num: true, render: (r) => num(r.qty) },
                { key: "orders", label: "Orders", num: true },
                { key: "value", label: "Sales", num: true, render: (r) => rupees(r.value) },
                { key: "share", label: "Share", num: true, sort: (r) => r.value, render: (r) => <span className="sr-share"><i style={{ width: `${pct(r.value, itemSales)}%` }} />{pct(r.value, itemSales)}%</span> },
              ]}
              foot={{ name: "Total", qty: num(prodRows.reduce((s, p) => s + p.qty, 0)), value: rupees(itemSales), share: "100%" }}
            />
          </section>

          <div className="sr-row">
            <section className="vs-card"><h3>Sales by category</h3><BarList rows={catRows} total={itemSales} /></section>
            <section className="vs-card">
              <h3>Best days of the week</h3>
              <p className="adm-muted sr-cap">Average sales per day</p>
              <div className="sr-week">
                {WEEKDAYS.map((d, i) => {
                  const maxW = Math.max(1, ...wdAvg);
                  return (
                    <div key={d} className={`sr-week__col ${i === bestWd && wdAvg[i] > 0 ? "is-best" : ""}`} title={`${d}: ${rupees(Math.round(wdAvg[i]))} a day · ${wd[i].orders} orders`}>
                      <small>{wdAvg[i] ? short(wdAvg[i]) : ""}</small>
                      <div className="sr-week__bar"><i style={{ height: `${(wdAvg[i] / maxW) * 100}%` }} /></div>
                      <span>{d}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="sr-row sr-row--3">
            <section className="vs-card"><h3>Where orders come from</h3><BarList rows={srcRows} total={now.sales} /></section>
            <section className="vs-card"><h3>Top cities</h3><BarList rows={cityRows} total={now.sales} /></section>
            <section className="vs-card"><h3>Payments received</h3><BarList rows={payRows} total={now.received} empty="No payments recorded yet" /></section>
          </div>

          <section className="vs-card">
            <h3>Top customers</h3>
            <SortTable
              initial={{ key: "value", dir: "desc" }}
              empty="No customer details entered"
              rows={custRows.slice().sort((a, b) => b.value - a.value).slice(0, 15)}
              cols={[
                { key: "name", label: "Customer", render: (r) => <span className="sr-prod">{r.name}{r.phone && <small>{r.phone}</small>}</span> },
                { key: "city", label: "City" },
                { key: "orders", label: "Orders", num: true },
                { key: "value", label: "Spent", num: true, render: (r) => rupees(r.value) },
                { key: "last", label: "Last order", num: true, render: (r) => fmtDay(r.last) },
              ]}
            />
          </section>
        </>
      )}

      {monthRows.length > 0 && (
        <section className="vs-card">
          <h3>Month by month</h3>
          <SortTable
            initial={{ key: "month", dir: "desc" }}
            empty=""
            rows={monthRows}
            cols={[
              { key: "month", label: "Month", render: (r) => <>{fmtMonth(r.month, true)}{r.partial && <small className="sr-sofar"> so far</small>}</> },
              { key: "orders", label: "Orders", num: true },
              { key: "items", label: "Items", num: true },
              { key: "sales", label: "Sales", num: true, render: (r) => rupees(r.sales) },
              { key: "avg", label: "Avg order", num: true, sort: (r) => r.sales / r.orders, render: (r) => rupees(Math.round(r.sales / r.orders)) },
              { key: "received", label: "Collected", num: true, render: (r) => rupees(r.received) },
              { key: "change", label: "vs month before", num: true, sort: (r) => r.change ?? -1e9, render: (r) => (r.partial ? <small className="sr-sofar">month not over</small> : r.change == null ? "—" : <span className={`sr-delta ${r.change > 0 ? "is-up" : r.change < 0 ? "is-down" : ""}`}>{r.change > 0 ? "▲" : r.change < 0 ? "▼" : "="} {Math.abs(r.change)}%</span>) },
            ]}
            foot={{ month: "Total", orders: num(monthRows.reduce((s, r) => s + r.orders, 0)), items: num(monthRows.reduce((s, r) => s + r.items, 0)), sales: rupees(monthRows.reduce((s, r) => s + r.sales, 0)), received: rupees(monthRows.reduce((s, r) => s + r.received, 0)) }}
          />
        </section>
      )}
      <p className="adm-muted vs-small">Sales include shipping charged and leave out cancelled orders. ▲▼ compare with the same length of time just before.</p>
    </div>
  );
}
