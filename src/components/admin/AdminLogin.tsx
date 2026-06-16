"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin({ production = false }: { production?: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setLoading(false);
    if (!res.ok) {
      if (res.status === 503) {
        setError(
          data.error ??
            "Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SECRET on your host (e.g. Vercel → Environment Variables), then redeploy.",
        );
        return;
      }
      setError(
        "Wrong username or password. On the live site, use the username and password you set in Vercel as ADMIN_USERNAME and ADMIN_PASSWORD.",
      );
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="sticker w-full max-w-md rounded-3xl border-4 border-ink-fixed bg-white p-8 text-ink-fixed [color-scheme:light]"
      >
        <p className="font-display text-3xl font-extrabold text-ink-fixed">Admin</p>
        <p className="mt-2 text-sm text-ink-fixed/70">mandeepdang.com control panel</p>

        {production ? (
          <p className="mt-3 rounded-xl border-2 border-dashed border-ink-fixed/25 bg-zinc-100 px-3 py-2 text-xs leading-relaxed text-ink-fixed/90">
            <strong className="font-bold text-ink-fixed">Production:</strong> sign in with{" "}
            <code className="rounded bg-ink-fixed/10 px-1 py-0.5 font-mono text-[0.7rem] text-ink-fixed">
              ADMIN_USERNAME
            </code>{" "}
            and{" "}
            <code className="rounded bg-ink-fixed/10 px-1 py-0.5 font-mono text-[0.7rem] text-ink-fixed">
              ADMIN_PASSWORD
            </code>{" "}
            from your Vercel project settings — they are never the same as optional local dev defaults in the
            repo.
          </p>
        ) : (
          <p className="mt-3 rounded-xl border-2 border-dashed border-ink-fixed/25 bg-lemon/50 px-3 py-2 text-xs leading-relaxed text-ink-fixed/90">
            <strong className="font-bold text-ink-fixed">Local dev:</strong> if you have no{" "}
            <code className="font-mono text-[0.7rem] text-ink-fixed">.env.local</code>, defaults are{" "}
            <code className="rounded bg-ink-fixed/10 px-1 font-mono text-[0.7rem] text-ink-fixed">admin</code> /{" "}
            <code className="rounded bg-ink-fixed/10 px-1 font-mono text-[0.7rem] text-ink-fixed">
              local-dev-password
            </code>
            . Override with <code className="font-mono text-[0.7rem] text-ink-fixed">ADMIN_USERNAME</code> and{" "}
            <code className="font-mono text-[0.7rem] text-ink-fixed">ADMIN_PASSWORD</code>.
          </p>
        )}

        {error ? (
          <p className="mt-4 rounded-xl border-4 border-ink-fixed bg-coral px-4 py-2 font-bold text-ink-fixed">
            {error}
          </p>
        ) : null}

        <label className="mt-6 block text-ink-fixed">
          <span className="text-sm font-bold text-ink-fixed">Username</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full rounded-xl border-4 border-ink-fixed bg-white px-4 py-3 font-medium text-ink-fixed caret-ink-fixed outline-none focus:bg-lemon/40"
            autoComplete="username"
            required
          />
        </label>

        <label className="mt-4 block text-ink-fixed">
          <span className="text-sm font-bold text-ink-fixed">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border-4 border-ink-fixed bg-white px-4 py-3 font-medium text-ink-fixed caret-ink-fixed outline-none focus:bg-lemon/40"
            autoComplete="current-password"
            required
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl border-4 border-ink-fixed bg-magenta py-3 font-bold text-white transition hover:-translate-y-1 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Enter"}
        </button>
      </form>
    </div>
  );
}
