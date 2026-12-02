"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import OrderForm, { METHOD, SOURCE, STATUS, emptyOrder, rupees, todayIST } from "./OrderForm";
import SalesReport, { RANGES } from "./SalesReport";
import { loadUi, saveUi } from "./persist";

const DRAFT_KEY = "sasuz_order_draft";
const LABEL = { ...Object.fromEntries(STATUS), ...Object.fromEntries(SOURCE) };
const METHOD_LABEL = Object.fromEntries(METHOD);
const num = (n) => Math.round(n || 0).toLocaleString("en-IN");
const niceDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const monthLong = (m) => new Date(m + "-01T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" });
const shortDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
const due = (o) => Math.max(0, (o.total || 0) - (o.received || 0));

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
/* ---------- the orders table ---------- */
const PAGE = 50;
const COLS = [
  ["date", "Date"], ["customer", "Customer"], ["total", "Total"], ["payment", "Payment"], ["status", "Status"], ["items", "Items"], ["source", "From"],
];
const sortVal = {
  date: (o) => `${o.date}|${String(o.createdAt || 0).padStart(15, "0")}`,
  customer: (o) => (o.customer?.name || "").toLowerCase(),
  items: (o) => o.items.reduce((s, it) => s + it.qty, 0),
  total: (o) => o.total,
  payment: (o) => due(o),
  status: (o) => STATUS.findIndex(([k]) => k === o.status),
  source: (o) => LABEL[o.source] || "",
};

function OrdersTable({ orders, onOpen, onPatch, sort, setSort }) {
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [orders.length, sort.key, sort.dir]);
  const rows = useMemo(() => {
    const get = sortVal[sort.key] || sortVal.date;
    return [...orders].sort((a, b) => { const A = get(a), B = get(b); return (A > B ? 1 : A < B ? -1 : 0) * (sort.dir === "asc" ? 1 : -1); });
  }, [orders, sort]);
  const live = orders.filter((o) => o.status !== "cancelled");
  const total = live.reduce((s, o) => s + o.total, 0);
  const dueSum = live.reduce((s, o) => s + due(o), 0);
  const items = live.reduce((s, o) => s + o.items.reduce((a, it) => a + it.qty, 0), 0);
  const stop = (e) => e.stopPropagation();
  return (
    <div className="ot-wrap">
      <table className="ot">
        <thead>
          <tr>
            {COLS.map(([k, l]) => (
              <th key={k} className={`ot-${k}`} aria-sort={sort.key === k ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                <button type="button" onClick={() => setSort((s) => ({ key: k, dir: s.key === k && s.dir === "desc" ? "asc" : "desc" }))}>
                  {l}{sort.key === k ? (sort.dir === "asc" ? " ↑" : " ↓") : ""}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, limit).map((o) => (
            <tr key={o.id} className={o.status === "cancelled" ? "is-cancelled" : ""} onClick={() => onOpen(o)} tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") onOpen(o); }} title="Open to edit">
              <td className="ot-date"><b>{shortDate(o.date)}</b><small>{o.orderNo || o.id}</small></td>
              <td className="ot-customer"><b>{o.customer?.name || "—"}</b><small>{[o.customer?.phone, o.customer?.city].filter(Boolean).join(" · ")}</small></td>
              <td className="ot-total"><b>{rupees(o.total)}</b>{o.discount ? <small>−{rupees(o.discount)} off</small> : null}</td>
              <td className="ot-payment" onClick={stop}>
                {o.payment === "paid" ? <span className="ord-badge ord-badge--paid">✓ Paid · {METHOD_LABEL[o.method]}</span> : (
                  <span className="ot-due">
                    <span className="ord-badge ord-badge--due">{rupees(due(o))} due</span>
                    {o.status !== "cancelled" && <button type="button" className="adm-link" onClick={() => onPatch(o, { payment: "paid" })}>Mark paid</button>}
                  </span>
                )}
              </td>
              <td className="ot-status" onClick={stop}>
                <select className={`ot-select ord-badge--${o.status}`} value={o.status} aria-label="Order status" onChange={(e) => onPatch(o, { status: e.target.value })}>
                  {STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </td>
              <td className="ot-items"><span>{o.items.map((it) => `${it.name} × ${it.qty}`).join(", ")}</span></td>
              <td className="ot-source">{LABEL[o.source]}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="ot-date"><b>{orders.length} order{orders.length === 1 ? "" : "s"}</b></td>
            <td className="ot-customer" />
            <td className="ot-total"><b>{rupees(total)}</b></td>
            <td className="ot-payment">{dueSum > 0 ? <span className="ot-duesum">{rupees(dueSum)} due</span> : <small>All paid</small>}</td>
            <td className="ot-status" />
            <td className="ot-items"><small>{num(items)} items</small></td>
            <td className="ot-source" />
          </tr>
        </tfoot>
      </table>
      {rows.length > limit && (
        <div className="ot-more"><button type="button" className="adm-btn adm-btn--sm" onClick={() => setLimit((l) => l + PAGE)}>Show {Math.min(PAGE, rows.length - limit)} more ({rows.length - limit} left)</button></div>
      )}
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
  const [custom, setCustom] = useState(ui.ordCustom || {});
  const [fMonth, setFMonth] = useState(ui.ordMonth || "all");
  const [sort, setSort] = useState(ui.ordSort || { key: "date", dir: "desc" });
  const [q, setQ] = useState(ui.ordQ || "");
  const [fStatus, setFStatus] = useState(ui.ordStatus || "all");
  const [fPay, setFPay] = useState(ui.ordPay || "all");
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(null); // order being added/edited
  const formStart = useRef("");

  useEffect(() => { saveUi({ ordView: view, ordRange: range, ordQ: q, ordStatus: fStatus, ordPay: fPay, ordCustom: custom, ordMonth: fMonth, ordSort: sort }); }, [view, range, q, fStatus, fPay, custom, fMonth, sort]);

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
  const patch = (o, change) => save({ ...o, ...change });
  const goToOrders = ({ status = "all", pay = "all" } = {}) => { setFStatus(status); setFPay(pay); setQ(""); setFMonth("all"); setView("list"); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const orders = data?.orders || [];
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return orders.filter((o) =>
      (fStatus === "all" || o.status === fStatus) &&
      (fMonth === "all" || o.date.startsWith(fMonth)) &&
      (fPay === "all" || (fPay === "paid" ? o.payment === "paid" : o.payment !== "paid" && o.status !== "cancelled")) &&
      (!t || `${o.customer?.name} ${o.customer?.phone} ${o.customer?.city} ${o.orderNo} ${o.id} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase().includes(t)));
  }, [orders, q, fStatus, fPay, fMonth]);
  const months = useMemo(() => [...new Set(orders.map((o) => o.date.slice(0, 7)))].sort().reverse(), [orders]);
  const count = (fn) => orders.filter(fn).length;
  const quick = [
    ["All orders", "all", "all", orders.length],
    ["To pack", "new", "all", count((o) => o.status === "new")],
    ["To ship", "packed", "all", count((o) => o.status === "packed")],
    ["On the way", "shipped", "all", count((o) => o.status === "shipped")],
    ["Not paid", "all", "pending", count((o) => o.status !== "cancelled" && o.payment !== "paid")],
  ];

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
          <div className="ot-quick" role="group" aria-label="Quick filters">
            {quick.map(([label, st, pay, n]) => {
              const on = fStatus === st && fPay === pay;
              return <button key={label} type="button" className={on ? "is-on" : ""} aria-pressed={on} onClick={() => { setFStatus(st); setFPay(pay); }}>{label} <b>{n}</b></button>;
            })}
          </div>
          <div className="ord-filters ot-filters">
            <input type="search" value={q} placeholder="Search name, phone, city, product, order no…" onChange={(e) => setQ(e.target.value)} />
            <select value={fMonth} onChange={(e) => setFMonth(e.target.value)} aria-label="Month">
              <option value="all">All months</option>
              {months.map((m) => <option key={m} value={m}>{monthLong(m)}</option>)}
            </select>
            <select value={fStatus} onChange={(e) => setFStatus(e.target.value)} aria-label="Status">
              <option value="all">All statuses</option>
              {STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <select value={fPay} onChange={(e) => setFPay(e.target.value)} aria-label="Payment">
              <option value="all">Paid + unpaid</option>
              <option value="pending">Not paid yet</option>
              <option value="paid">Paid</option>
            </select>
            {shown.length > 0 && <button className="adm-btn adm-btn--sm adm-btn--ghost" onClick={() => downloadCsv(shown)}>Download Excel (CSV)</button>}
          </div>
          {!orders.length ? (
            <div className="vs-card ord-empty">
              <h3>No orders recorded yet</h3>
              <p className="adm-muted">Press <b>+ Add order</b> to record an order — today's or an older one. Sales and revenue appear in <b>Sales report</b>.</p>
            </div>
          ) : !shown.length ? (
            <p className="adm-muted">No orders match these filters. <button className="adm-link" onClick={() => goToOrders()}>Show all orders</button></p>
          ) : (
            <OrdersTable orders={shown} onOpen={open} onPatch={patch} sort={sort} setSort={setSort} />
          )}
        </>
      )}

      {data && view === "report" && <SalesReport orders={orders} products={products} range={range} setRange={setRange} custom={custom} setCustom={setCustom} goToOrders={goToOrders} />}

      {form && <OrderForm initial={form} products={products} onSave={save} onDelete={remove} onClose={() => closeForm(false)} onDraft={onDraft} />}
    </div>
  );
}
