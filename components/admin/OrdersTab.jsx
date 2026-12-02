"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import OrderForm, { METHOD, SOURCE, STATUS, emptyOrder, rupees, todayIST } from "./OrderForm";
import { loadUi, saveUi } from "./persist";

const DRAFT_KEY = "sasuz_order_draft";
const LABEL = { ...Object.fromEntries(STATUS), ...Object.fromEntries(SOURCE) };
const METHOD_LABEL = Object.fromEntries(METHOD);
const num = (n) => Math.round(n || 0).toLocaleString("en-IN");
const niceDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const monthName = (m) => new Date(m + "-01T00:00:00").toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
const due = (o) => Math.max(0, (o.total || 0) - (o.received || 0));

/* ---------- date ranges for the sales report ---------- */
function rangeOf(key) {
  const t = todayIST();
  const [y, m] = t.split("-").map(Number);
  const ym = (yy, mm) => `${yy}-${String(mm).padStart(2, "0")}`;
  const back = (n) => { let yy = y, mm = m - n; while (mm < 1) { mm += 12; yy--; } return [yy, mm]; };
  const lastDay = (yy, mm) => new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  switch (key) {
    case "month": return { from: `${ym(y, m)}-01`, to: t, label: "This month" };
    case "last": { const [yy, mm] = back(1); return { from: `${ym(yy, mm)}-01`, to: `${ym(yy, mm)}-${lastDay(yy, mm)}`, label: "Last month" }; }
    case "3m": { const [yy, mm] = back(2); return { from: `${ym(yy, mm)}-01`, to: t, label: "Last 3 months" }; }
    case "year": { const fy = m >= 4 ? y : y - 1; return { from: `${fy}-04-01`, to: t, label: `This financial year (Apr ${fy}–)` }; }
    default: return { from: "0000-01-01", to: "9999-12-31", label: "All time" };
  }
}
const RANGES = [["month", "This month"], ["last", "Last month"], ["3m", "3 months"], ["year", "This FY"], ["all", "All time"]];

/* ---------- CSV download ---------- */
function downloadCsv(orders) {
  const head = ["Date", "Order no", "Customer", "Phone", "City", "Items", "Subtotal", "Discount", "Shipping", "Total", "Received", "Due", "Payment", "Paid by", "Status", "Source", "Note"];
  const esc = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = orders.map((o) => [
    o.date, o.orderNo || o.id, o.customer?.name, o.customer?.phone, o.customer?.city,
    o.items.map((it) => `${it.name} x${it.qty} @${it.price}`).join("; "),
    o.subtotal, o.discount, o.shipping, o.total, o.received, due(o),
    o.payment === "paid" ? "Paid" : "Not paid", METHOD_LABEL[o.method] || o.method, LABEL[o.status] || o.status, LABEL[o.source] || o.source, o.note,
  ]);
  const csv = "﻿" + [head, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `sasuz-orders-${todayIST()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- small pieces ---------- */
function Badge({ kind, children }) {
  return <span className={`ord-badge ord-badge--${kind}`}>{children}</span>;
}

function OrderCard({ o, onOpen, onPaid }) {
  const items = o.items.map((it) => `${it.name} × ${it.qty}`).join(", ");
  return (
    <li className={`ord-card ${o.status === "cancelled" ? "is-cancelled" : ""}`}>
      <button type="button" className="ord-card__main" onClick={() => onOpen(o)}>
        <div className="ord-card__top">
          <b>{o.customer?.name || "Customer"}</b>
          <strong>{rupees(o.total)}</strong>
        </div>
        <div className="ord-card__meta">
          {niceDate(o.date)}{o.customer?.city ? ` · ${o.customer.city}` : ""}{o.orderNo ? ` · ${o.orderNo}` : ""}
        </div>
        <div className="ord-card__items">{items}</div>
        <div className="ord-card__badges">
          <Badge kind={o.status}>{LABEL[o.status]}</Badge>
          {o.payment === "paid" ? <Badge kind="paid">✓ Paid · {METHOD_LABEL[o.method]}</Badge> : <Badge kind="due">! {rupees(due(o))} due</Badge>}
          <Badge kind="src">{LABEL[o.source]}</Badge>
        </div>
      </button>
      {o.payment !== "paid" && o.status !== "cancelled" && (
        <button type="button" className="adm-btn adm-btn--sm ord-card__paid" onClick={() => onPaid(o)}>Mark as paid</button>
      )}
    </li>
  );
}

function Tile({ label, value, hint }) {
  return (
    <div className="vs-tile">
      <span className="vs-tile__label">{label}</span>
      <b className="vs-tile__value">{value}</b>
      {hint && <span className="vs-tile__foot"><small>{hint}</small></span>}
    </div>
  );
}

function Ranked({ title, rows, fmt = num, empty = "No orders in this period" }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="vs-card">
      <h3>{title}</h3>
      {!rows.length ? <p className="adm-muted vs-empty">{empty}</p> : (
        <ul className="vs-rank">
          {rows.map(([name, v, extra]) => (
            <li key={name}>
              <div className="vs-rank__row"><span>{name}</span><b>{fmt(v)}{extra && <small> · {extra}</small>}</b></div>
              <div className="vs-rank__track"><i style={{ width: `${Math.max(2, (v / max) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function SalesChart({ points, title }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...points.map((p) => p.value));
  const mag = Math.pow(10, Math.floor(Math.log10(max)));
  const step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => max / s <= 5) || mag * 10;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).reverse();
  const every = points.length > 20 ? 7 : points.length > 12 ? 2 : 1;
  const h = hover != null ? points[hover] : null;
  const short = (v) => (v >= 100000 ? `₹${Math.round(v / 1000) / 100}L` : v >= 1000 ? `₹${Math.round(v / 100) / 10}k` : `₹${v}`);
  return (
    <section className="vs-card vs-chart">
      <div className="vs-chart__head">
        <h3>{title}</h3>
        <p className="adm-muted">{h ? <>{h.label}: <b>{rupees(h.value)}</b> · {h.orders} order{h.orders === 1 ? "" : "s"}</> : "Hover or tap a bar for details"}</p>
      </div>
      <div className="vs-plot">
        <div className="vs-yaxis">{ticks.map((t) => <span key={t}>{short(t)}</span>)}</div>
        <div className="vs-bars" onMouseLeave={() => setHover(null)}>
          <div className="vs-grid">{ticks.map((t) => <i key={t} />)}</div>
          {points.map((p, i) => (
            <button key={p.key} type="button" className={`vs-bar ${hover === i ? "is-on" : ""}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setHover(i)} aria-label={`${p.label}: ${rupees(p.value)}, ${p.orders} orders`}>
              <i style={{ height: `${(p.value / top) * 100}%` }} />
              {(points.length - 1 - i) % every === 0 && <span className="vs-bar__x">{p.tick}</span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Report({ orders, range, setRange }) {
  const r = rangeOf(range);
  const inRange = orders.filter((o) => o.date >= r.from && o.date <= r.to);
  const live = inRange.filter((o) => o.status !== "cancelled");
  const sales = live.reduce((s, o) => s + o.total, 0);
  const received = live.reduce((s, o) => s + (o.received || 0), 0);
  const pending = sales - received;
  const itemsSold = live.reduce((s, o) => s + o.items.reduce((a, it) => a + it.qty, 0), 0);
  const cancelled = inRange.length - live.length;

  // chart: days for a month, months for longer
  const daily = range === "month" || range === "last";
  const buckets = new Map();
  if (daily) {
    const [fy, fm] = r.from.split("-").map(Number);
    const end = range === "month" ? Number(r.to.slice(8, 10)) : new Date(Date.UTC(fy, fm, 0)).getUTCDate();
    for (let d = 1; d <= end; d++) { const k = `${r.from.slice(0, 7)}-${String(d).padStart(2, "0")}`; buckets.set(k, { key: k, value: 0, orders: 0, label: niceDate(k), tick: String(d) }); }
    live.forEach((o) => { const b = buckets.get(o.date); if (b) { b.value += o.total; b.orders++; } });
  } else {
    const months = [...new Set(live.map((o) => o.date.slice(0, 7)))].sort();
    const first = range === "all" ? months[0] : r.from.slice(0, 7);
    if (first) {
      let [y, m] = first.split("-").map(Number);
      const last = todayIST().slice(0, 7);
      for (let guard = 0; guard < 120; guard++) {
        const k = `${y}-${String(m).padStart(2, "0")}`;
        buckets.set(k, { key: k, value: 0, orders: 0, label: new Date(k + "-01T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" }), tick: monthName(k) });
        if (k >= last) break;
        m++; if (m > 12) { m = 1; y++; }
      }
    }
    live.forEach((o) => { const b = buckets.get(o.date.slice(0, 7)); if (b) { b.value += o.total; b.orders++; } });
  }
  const points = [...buckets.values()];

  const group = (fn) => { const m = {}; live.forEach((o) => fn(o, m)); return m; };
  const prod = group((o, m) => o.items.forEach((it) => { const k = it.name; m[k] = m[k] || { v: 0, q: 0 }; m[k].v += it.qty * it.price; m[k].q += it.qty; }));
  const topProducts = Object.entries(prod).sort((a, b) => b[1].v - a[1].v).slice(0, 10).map(([k, x]) => [k, x.v, `${num(x.q)} sold`]);
  const bySource = Object.entries(group((o, m) => { m[LABEL[o.source] || o.source] = (m[LABEL[o.source] || o.source] || 0) + o.total; })).sort((a, b) => b[1] - a[1]);
  const byCity = Object.entries(group((o, m) => { const c = (o.customer?.city || "Not entered").trim(); const k = c.charAt(0).toUpperCase() + c.slice(1); m[k] = (m[k] || 0) + o.total; })).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const byMethod = Object.entries(group((o, m) => { if (!o.received) return; const k = METHOD_LABEL[o.method] || o.method; m[k] = (m[k] || 0) + o.received; })).sort((a, b) => b[1] - a[1]);
  const customers = group((o, m) => { const k = (o.customer?.phone || o.customer?.name || "").replace(/\s/g, "").toLowerCase(); if (k) m[k] = (m[k] || 0) + 1; });
  const repeat = Object.values(customers).filter((n) => n > 1).length;

  return (
    <div className="vs">
      <div className="vs-range ord-range" role="tablist" aria-label="Period">
        {RANGES.map(([k, l]) => <button key={k} role="tab" aria-selected={range === k} className={range === k ? "is-on" : ""} onClick={() => setRange(k)}>{l}</button>)}
      </div>
      <div className="vs-tiles">
        <Tile label="Sales" value={rupees(sales)} hint={`${num(live.length)} orders${cancelled ? ` · ${cancelled} cancelled not counted` : ""}`} />
        <Tile label="Money received" value={rupees(received)} />
        <Tile label="Still to collect" value={rupees(pending)} hint={pending > 0 ? "from unpaid orders" : "all collected"} />
        <Tile label="Average order" value={rupees(live.length ? Math.round(sales / live.length) : 0)} />
        <Tile label="Items sold" value={num(itemsSold)} />
        <Tile label="Repeat customers" value={num(repeat)} hint="ordered more than once" />
      </div>
      {points.length > 1 && sales > 0 && <SalesChart points={points} title={daily ? "Sales per day" : "Sales per month"} />}
      <div className="vs-grid2">
        <Ranked title="Best-selling products (by sales)" rows={topProducts} fmt={rupees} />
        <Ranked title="Sales by where orders came from" rows={bySource} fmt={rupees} />
        <Ranked title="Sales by city" rows={byCity} fmt={rupees} />
        <Ranked title="Money received by payment type" rows={byMethod} fmt={rupees} empty="No payments recorded in this period" />
      </div>
      <p className="adm-muted vs-small">{r.label}{range !== "all" ? ` · ${niceDate(r.from)} to ${niceDate(r.to)}` : ""}. Sales include shipping charged and exclude cancelled orders.</p>
    </div>
  );
}

function Setup() {
  return (
    <section className="vs-card vs-setup">
      <h3>Switch on order records (one time, free)</h3>
      <p>Orders are kept in the same free database as the visitor stats. Connect it once in Vercel:</p>
      <ol>
        <li><b>vercel.com</b> → your <b>sasuz</b> project → <b>Storage</b> → <b>Upstash</b> → <b>Upstash for Redis</b> → <b>Create</b> (Free plan).</li>
        <li>Connect it to the <b>sasuz</b> project with prefix <b>KV</b>, all environments.</li>
        <li><b>Deployments</b> → ⋯ → <b>Redeploy</b>, then reload this page.</li>
      </ol>
    </section>
  );
}

/* ---------- main ---------- */
export default function OrdersTab({ products }) {
  const ui = useMemo(() => loadUi(), []);
  const [view, setView] = useState(ui.ordView === "report" ? "report" : "list");
  const [range, setRange] = useState(RANGES.some(([k]) => k === ui.ordRange) ? ui.ordRange : "month");
  const [q, setQ] = useState(ui.ordQ || "");
  const [fStatus, setFStatus] = useState(ui.ordStatus || "all");
  const [fPay, setFPay] = useState(ui.ordPay || "all");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(null); // order being added/edited
  const formStart = useRef("");

  useEffect(() => { saveUi({ ordView: view, ordRange: range, ordQ: q, ordStatus: fStatus, ordPay: fPay }); }, [view, range, q, fStatus, fPay]);

  const load = useCallback(async () => {
    setErr("");
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const j = await res.json();
      if (!j.ok) throw new Error(j.error);
      setData(j);
    } catch (e) {
      setErr(navigator.onLine === false ? "You're offline. Orders will load when the internet is back." : e.message || "Could not load orders.");
    }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const up = () => load(); window.addEventListener("online", up); return () => window.removeEventListener("online", up); }, [load]);

  // an order form that was open before a reload comes back
  useEffect(() => {
    try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); if (d?.order) { setForm(d.order); formStart.current = d.start || ""; } } catch {}
  }, []);
  const onDraft = useCallback((o) => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ order: o, start: formStart.current })); } catch {} }, []);
  const closeForm = useCallback((force) => {
    if (!force) {
      try {
        const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
        if (d?.order && JSON.stringify(d.order) !== formStart.current && !confirm("Close without saving this order?")) return;
      } catch {}
    }
    try { localStorage.removeItem(DRAFT_KEY); } catch {}
    setForm(null);
  }, []);
  const open = (o) => { const start = o || emptyOrder(); formStart.current = JSON.stringify(start); setForm(start); };

  const save = async (order) => {
    try {
      const res = await fetch("/api/admin/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order }) });
      if (res.status === 401) { window.location.href = "/admin/login"; return "Please log in again."; }
      const j = await res.json();
      if (!j.ok) return j.error || "Could not save the order.";
      setData((d) => ({ ...d, orders: [j.order, ...(d?.orders || []).filter((x) => x.id !== j.order.id)].sort((a, b) => (a.date === b.date ? (b.createdAt || 0) - (a.createdAt || 0) : a.date < b.date ? 1 : -1)) }));
      closeForm(true);
      setNotice(`Order ${order.id ? "updated" : "saved"} · ${rupees(j.order.total)}${j.order.customer?.name ? ` · ${j.order.customer.name}` : ""}`);
      setTimeout(() => setNotice(""), 3500);
      return "";
    } catch {
      return navigator.onLine === false ? "You're offline. The order is kept on this device — press Save again when the internet is back." : "Could not save. Check your internet and try again.";
    }
  };
  const remove = async (o) => {
    if (!confirm(`Delete this order${o.customer?.name ? ` from ${o.customer.name}` : ""} (${rupees(o.total)})? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/orders?id=${encodeURIComponent(o.id)}`, { method: "DELETE" });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error);
      setData((d) => ({ ...d, orders: d.orders.filter((x) => x.id !== o.id) }));
      closeForm(true);
    } catch (e) { alert(e.message || "Could not delete the order."); }
  };
  const markPaid = (o) => save({ ...o, payment: "paid" });

  const orders = data?.orders || [];
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return orders.filter((o) =>
      (fStatus === "all" || o.status === fStatus) &&
      (fPay === "all" || (fPay === "paid" ? o.payment === "paid" : o.payment !== "paid" && o.status !== "cancelled")) &&
      (!t || `${o.customer?.name} ${o.customer?.phone} ${o.customer?.city} ${o.orderNo} ${o.id} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase().includes(t)));
  }, [orders, q, fStatus, fPay]);
  const shownTotal = shown.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const toCollect = orders.filter((o) => o.status !== "cancelled" && o.payment !== "paid").reduce((s, o) => s + due(o), 0);

  if (data?.mode === "off") return <div className="vs"><Setup /></div>;

  return (
    <div className="ord">
      <div className="vs-top">
        <div className="vs-range" role="tablist" aria-label="Orders view">
          <button role="tab" aria-selected={view === "list"} className={view === "list" ? "is-on" : ""} onClick={() => setView("list")}>Orders{orders.length ? ` (${orders.length})` : ""}</button>
          <button role="tab" aria-selected={view === "report"} className={view === "report" ? "is-on" : ""} onClick={() => setView("report")}>Sales report</button>
        </div>
        <button className="adm-btn adm-btn--primary" onClick={() => open(null)}>+ Add order</button>
      </div>

      {data?.mode === "memory" && <p className="adm-banner adm-banner--inline">Running on your computer: orders added here are test orders and disappear when the website restarts. Real orders are kept on www.sasuz.in.</p>}
      {err && <p className="adm-banner adm-banner--warn adm-banner--inline">{err} <button className="adm-link" onClick={load}>Try again</button></p>}
      {notice && <p className="adm-banner adm-banner--inline" role="status">✓ {notice}</p>}

      {!data && !err && <p className="adm-muted">Loading orders…</p>}

      {data && view === "list" && (
        <>
          <div className="ord-filters">
            <input type="search" value={q} placeholder="Search name, phone, city, product…" onChange={(e) => setQ(e.target.value)} />
            <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} aria-label="Status">
              <option value="all">All statuses</option>
              {STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <select value={fPay} onChange={(e) => setFPay(e.target.value)} aria-label="Payment">
              <option value="all">Paid + unpaid</option>
              <option value="pending">Not paid yet</option>
              <option value="paid">Paid</option>
            </select>
          </div>
          <div className="ord-summary">
            <span>{shown.length} order{shown.length === 1 ? "" : "s"} · <b>{rupees(shownTotal)}</b>{toCollect > 0 && <> · <span className="ord-due">{rupees(toCollect)} still to collect</span></>}</span>
            {shown.length > 0 && <button className="adm-btn adm-btn--sm adm-btn--ghost" onClick={() => downloadCsv(shown)}>Download Excel (CSV)</button>}
          </div>
          {!orders.length ? (
            <div className="vs-card ord-empty">
              <h3>No orders recorded yet</h3>
              <p className="adm-muted">Press <b>+ Add order</b> to record an order — today's or an older one. Sales and revenue appear in <b>Sales report</b>.</p>
            </div>
          ) : !shown.length ? (
            <p className="adm-muted">No orders match this search.</p>
          ) : (
            <ul className="ord-list">{shown.map((o) => <OrderCard key={o.id} o={o} onOpen={open} onPaid={markPaid} />)}</ul>
          )}
        </>
      )}

      {data && view === "report" && <Report orders={orders} range={range} setRange={setRange} />}

      {form && <OrderForm initial={form} products={products} onSave={save} onDelete={remove} onClose={() => closeForm(false)} onDraft={onDraft} />}
    </div>
  );
}
