"use client";

import { useState } from "react";
import { admin } from "@/components/admin/labels";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
      <form
        className="w-full max-w-md rounded-2xl border border-gold-500/20 bg-ink-900 p-8 shadow-lift"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError("");
          const password = String(new FormData(event.currentTarget).get("password") ?? "");
          const response = await fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password }),
          });
          setPending(false);
          if (!response.ok) {
            setError(response.status === 429 ? admin.login.tooMany : admin.login.incorrect);
            return;
          }
          window.location.href = "/admin";
        }}
      >
        <p className="text-[10px] uppercase tracking-[0.28em] text-gold-400">{admin.brand}</p>
        <h1 className="font-display mt-2 text-3xl text-gold-50">{admin.login.title}</h1>
        <label className="mt-8 grid gap-2 text-xs uppercase tracking-[0.16em] text-gold-400">
          {admin.login.password}
          <input
            name="password"
            type="password"
            required
            autoFocus
            className="rounded-lg border border-gold-500/20 bg-ink-800 px-3 py-3 text-sm normal-case tracking-normal text-gold-50 outline-none focus:border-gold-400"
          />
        </label>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-full bg-gold-sheen py-3 text-sm font-semibold text-ink-950 disabled:opacity-50"
        >
          {pending ? admin.login.checking : admin.login.enter}
        </button>
      </form>
    </main>
  );
}
