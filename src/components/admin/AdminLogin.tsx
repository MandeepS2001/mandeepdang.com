"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogin() {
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
    setLoading(false);
    if (!res.ok) {
      setError("Wrong username or password");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="sticker w-full max-w-md rounded-3xl bg-white p-8"
      >
        <p className="font-display text-3xl font-extrabold">Admin</p>
        <p className="mt-2 text-sm opacity-70">mandeepdang.com control panel</p>

        {error ? (
          <p className="mt-4 rounded-xl border-4 border-ink bg-coral px-4 py-2 font-bold">
            {error}
          </p>
        ) : null}

        <label className="mt-6 block">
          <span className="text-sm font-bold">Username</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full rounded-xl border-4 border-ink px-4 py-3 font-medium outline-none focus:bg-lemon/30"
            autoComplete="username"
            required
          />
        </label>

        <label className="mt-4 block">
          <span className="text-sm font-bold">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border-4 border-ink px-4 py-3 font-medium outline-none focus:bg-lemon/30"
            autoComplete="current-password"
            required
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-xl border-4 border-ink bg-magenta py-3 font-bold text-white transition hover:-translate-y-1 disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Enter"}
        </button>
      </form>
    </div>
  );
}
