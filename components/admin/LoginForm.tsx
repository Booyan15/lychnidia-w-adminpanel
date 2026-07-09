"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type LoginFormProps = {
  adminSetupError: string;
};

export function LoginForm({ adminSetupError }: LoginFormProps) {
  const router = useRouter();
  const adminConfigured = !adminSetupError;
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      setMessage(body?.message || "Login failed.");
      setSubmitting(false);
      return;
    }

    setPassword("");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md rounded-[2rem] border border-brand-gold/20 bg-white p-6 shadow-soft">
        <Image src="/images/temno.png" alt="Lychnidia" width={96} height={96} className="mx-auto h-24 w-24 rounded-full object-contain" />
        <h1 className="mt-5 text-center text-3xl font-black text-brand-ink">Admin login</h1>
        <p className="mt-2 text-center text-sm leading-6 text-stone-500">
          {adminConfigured
            ? "Enter the admin password to manage menu items."
            : adminSetupError}
        </p>
        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-bold text-stone-600">Password</span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            autoComplete="current-password"
            disabled={!adminConfigured || submitting}
            className="w-full rounded-2xl border-brand-gold/25 focus:border-brand-amber focus:ring-brand-gold/20"
            required
          />
        </label>
        {message ? <p className="mt-3 text-sm font-semibold text-red-700">{message}</p> : null}
        <button
          type="submit"
          disabled={!adminConfigured || submitting}
          className="mt-5 w-full rounded-2xl bg-brand-ink px-4 py-3 font-black text-white transition hover:bg-brand-amber disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Checking..." : "Open admin"}
        </button>
      </form>
    </main>
  );
}
