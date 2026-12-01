"use client";

import Image from "next/image";
import { useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.trim(), password }) });
      const data = await res.json();
      if (data.ok) window.location.href = "/admin";
      else setError(data.error || "Login failed.");
    } catch {
      setError("Could not connect. Check your internet and try again.");
    }
    setBusy(false);
  };

  return (
    <main className="adm-login">
      <form className="adm-login__card" onSubmit={submit}>
        <Image src="/images/brand/logo-full.webp" alt="SASUZ" width={900} height={760} className="adm-login__logo" priority />
        <h1>Admin login</h1>
        <label className="adm-field">
          <span>Email</span>
          <input type="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="adm-field">
          <span>Password</span>
          <div className="adm-pass">
            <input type={show ? "text" : "password"} autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </div>
        </label>
        {error && <p className="adm-error">{error}</p>}
        <button className="adm-btn adm-btn--primary adm-btn--block" disabled={busy}>{busy ? "Checking…" : "Log in"}</button>
      </form>
    </main>
  );
}
