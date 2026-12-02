"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ADMIN_DEVICE_KEY } from "@/lib/analytics";
import { loadUi, saveUi } from "./persist";

const RANGES = [[1, "Today"], [7, "7 days"], [30, "30 days"], [90, "90 days"]];
const num = (n) => Math.round(n || 0).toLocaleString("en-IN");
const rs = (n) => "₹" + num(n);
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);
const shortDay = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const longDay = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

function Change({ now, before }) {
  if (before == null) return null;
  if (!before && !now) return <span className="vs-chg">no change</span>;
  if (!before) return <span className="vs-chg is-up">▲ new</span>;
  const p = Math.round(((now - before) / before) * 100);
  if (p === 0) return <span className="vs-chg">same as before</span>;
  return <span className={`vs-chg ${p > 0 ? "is-up" : "is-down"}`}>{p > 0 ? "▲" : "▼"} {Math.abs(p)}%</span>;
}

function Tile({ label, value, now, before, hint }) {
  return (
    <div className="vs-tile">
      <span className="vs-tile__label">{label}</span>
      <b className="vs-tile__value">{value}</b>
      <span className="vs-tile__foot"><Change now={now} before={before} />{hint && <small>{hint}</small>}</span>
    </div>
  );
}

/* ranked list with a thin magnitude bar */
function Ranked({ title, rows, empty = "No data yet", fmt = num, unit }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  const total = rows.reduce((s, r) => s + r[1], 0);
  return (
    <section className="vs-card">
      <h3>{title}</h3>
      {!rows.length ? <p className="adm-muted vs-empty">{empty}</p> : (
        <ul className="vs-rank">
          {rows.map(([name, v]) => (
            <li key={name} title={`${name}: ${fmt(v)}${unit ? " " + unit : ""} (${pct(v, total)}%)`}>
              <div className="vs-rank__row"><span>{name}</span><b>{fmt(v)}</b></div>
              <div className="vs-rank__track"><i style={{ width: `${Math.max(2, (v / max) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DailyChart({ daily }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const step = max <= 5 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : max <= 50 ? 10 : max <= 100 ? 20 : max <= 250 ? 50 : max <= 500 ? 100 : Math.ceil(max / 5 / 100) * 100;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step).reverse();
  const every = daily.length > 45 ? 14 : daily.length > 14 ? 7 : 1;
  const h = hover != null ? daily[hover] : null;
  return (
    <section className="vs-card vs-chart">
      <div className="vs-chart__head">
        <h3>Visitors per day</h3>
        <p className="adm-muted">{h ? <>{longDay(h.day)}: <b>{num(h.visitors)}</b> visitors · {num(h.views)} page views · {num(h.orders)} orders{h.value ? ` (${rs(h.value)})` : ""}</> : "Hover or tap a bar for details"}</p>
      </div>
      <div className="vs-plot">
        <div className="vs-yaxis">{ticks.map((t) => <span key={t}>{num(t)}</span>)}</div>
        <div className="vs-bars" onMouseLeave={() => setHover(null)}>
          <div className="vs-grid">{ticks.map((t) => <i key={t} />)}</div>
          {daily.map((d, i) => (
            <button
              key={d.day}
              type="button"
              className={`vs-bar ${hover === i ? "is-on" : ""}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => setHover(i)}
              aria-label={`${longDay(d.day)}: ${d.visitors} visitors, ${d.views} page views, ${d.orders} orders`}
            >
              <i style={{ height: `${(d.visitors / top) * 100}%` }} />
              {(daily.length - 1 - i) % every === 0 && <span className="vs-bar__x">{shortDay(d.day)}</span>}
            </button>
          ))}
        </div>
      </div>
      <details className="vs-table">
        <summary>Show as a table</summary>
        <table>
          <thead><tr><th>Day</th><th>Visitors</th><th>Page views</th><th>Product views</th><th>Add to cart</th><th>Orders</th><th>Order value</th></tr></thead>
          <tbody>
            {[...daily].reverse().map((d) => (
              <tr key={d.day}><td>{longDay(d.day)}</td><td>{num(d.visitors)}</td><td>{num(d.views)}</td><td>{num(d.product)}</td><td>{num(d.carts)}</td><td>{num(d.orders)}</td><td>{rs(d.value)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function Funnel({ t }) {
  const steps = [
    ["Visited the website", t.visitors],
    ["Added something to the cart", t.carters],
    ["Sent an order on WhatsApp", t.buyers],
  ];
  const max = Math.max(1, t.visitors);
  return (
    <section className="vs-card">
      <h3>From visit to order</h3>
      <ol className="vs-funnel">
        {steps.map(([label, v], i) => (
          <li key={label}>
            <div className="vs-rank__row"><span>{label}</span><b>{num(v)}{i > 0 && <small> · {pct(v, t.visitors)}%</small>}</b></div>
            <div className="vs-rank__track vs-rank__track--big"><i style={{ width: `${Math.max(v ? 2 : 0, (v / max) * 100)}%` }} /></div>
          </li>
        ))}
      </ol>
      <p className="adm-muted vs-small">People are counted once per day. Orders are WhatsApp messages started from the website — confirm payment in WhatsApp.</p>
    </section>
  );
}

function Setup() {
  return (
    <section className="vs-card vs-setup">
      <h3>Switch on visitor stats (one time, free)</h3>
      <p>Visitor numbers need a small free database to be stored in. Connect it once in Vercel:</p>
      <ol>
        <li>Open <b>vercel.com</b> → your <b>sasuz</b> project → <b>Storage</b> tab (or <b>Integrations → Browse Marketplace</b>).</li>
        <li>Choose <b>Upstash</b> → <b>Upstash for Redis</b> → <b>Create</b>. Pick the <b>Free</b> plan and the region <b>Mumbai (ap-south-1)</b> if offered.</li>
        <li>When asked, <b>connect it to the sasuz project</b> (all environments). Vercel adds the settings by itself — no copying needed.</li>
        <li>Vercel → <b>Deployments</b> → ⋯ → <b>Redeploy</b>. Then reload this page.</li>
      </ol>
      <p className="adm-muted vs-small">Counting starts from that moment — earlier visits can't be counted.</p>
    </section>
  );
}

export default function VisitorsTab({ products }) {
  const [days, setDays] = useState(() => ([1, 7, 30, 90].includes(loadUi().vdays) ? loadUi().vdays : 7));
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [excluded, setExcluded] = useState(true);

  const names = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p.name])), [products]);

  const load = useCallback(async (n) => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(`/api/admin/stats?days=${n}`, { cache: "no-store" });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || "Could not load visitor stats.");
      setData(j);
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(days); saveUi({ vdays: days }); }, [days, load]);
  useEffect(() => {
    try { setExcluded(localStorage.getItem(ADMIN_DEVICE_KEY) === "1"); } catch {}
  }, []);

  const toggleDevice = () => {
    try {
      if (excluded) localStorage.removeItem(ADMIN_DEVICE_KEY);
      else localStorage.setItem(ADMIN_DEVICE_KEY, "1");
      setExcluded(!excluded);
    } catch {}
  };

  if (data?.mode === "off") return <div className="vs"><Setup /></div>;

  const t = data?.totals;
  const p = data?.prev;
  const label = (id) => names[id] || id;

  return (
    <div className="vs">
      <div className="vs-top">
        <div className="vs-range" role="tablist" aria-label="Time range">
          {RANGES.map(([n, l]) => (
            <button key={n} role="tab" aria-selected={days === n} className={days === n ? "is-on" : ""} onClick={() => setDays(n)}>{l}</button>
          ))}
        </div>
        <div className="vs-top__right">
          {data && <span className="vs-live" title="People active on the website in the last 5 minutes"><i />{num(data.live)} on the website now</span>}
          <button className="adm-btn adm-btn--sm" onClick={() => load(days)} disabled={loading}>{loading ? "Loading…" : "Refresh"}</button>
        </div>
      </div>

      {data?.mode === "memory" && <p className="adm-banner adm-banner--inline">Running on your computer: these numbers are test numbers and reset when the website restarts. Real numbers appear on www.sasuz.in.</p>}
      {err && <p className="adm-banner adm-banner--stop adm-banner--inline">{err}</p>}

      {t && (
        <>
          <div className="vs-tiles">
            <Tile label="Visitors" value={num(t.visitors)} now={t.visitors} before={p.visitors} hint="different people" />
            <Tile label="Page views" value={num(t.views)} now={t.views} before={p.views} />
            <Tile label="Product views" value={num(t.product)} now={t.product} before={p.product} hint="product details opened" />
            <Tile label="Added to cart" value={num(t.carts)} now={t.carts} before={p.carts} hint="times" />
            <Tile label="WhatsApp orders" value={num(t.orders)} now={t.orders} before={p.orders} hint={t.visitors ? `${pct(t.buyers, t.visitors)}% of visitors` : ""} />
            <Tile label="Order value" value={rs(t.value)} now={t.value} before={p.value} hint="before shipping" />
          </div>
          <p className="adm-muted vs-small vs-compare">▲▼ compared with the {days === 1 ? "previous day" : `previous ${days} days`}.{t.chats ? ` ${num(t.chats)} people also tapped “Chat on WhatsApp”.` : ""}</p>

          {data.daily.length > 1 && <DailyChart daily={data.daily} />}

          <div className="vs-grid2">
            <Funnel t={t} />
            <Ranked title="Where visitors come from" rows={data.sources} unit="visitors" />
            <Ranked title="Most viewed products" rows={data.products.map(([id, v]) => [label(id), v])} unit="views" empty="No product has been opened yet" />
            <Ranked title="Most added to cart" rows={data.carted.map(([id, v]) => [label(id), v])} unit="pieces" empty="Nothing added to cart yet" />
            <Ranked title="Cities" rows={data.cities} unit="visitors" />
            <Ranked title="Devices" rows={data.devices} unit="visitors" />
          </div>
        </>
      )}

      <div className="vs-foot">
        <p className="adm-muted vs-small">
          Counted on your own website — no cookies, no ad trackers. Bots and logged-in admins are not counted.
        </p>
        <button className="adm-btn adm-btn--sm adm-btn--ghost" onClick={toggleDevice}>
          {excluded ? "This device is not counted ✓ (count it again)" : "Don't count my visits on this device"}
        </button>
      </div>
    </div>
  );
}
