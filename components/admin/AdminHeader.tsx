"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminHeaderProps = {
  productCount: number;
  categoryCount: number;
};

export function AdminHeader({ productCount, categoryCount }: AdminHeaderProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <header className="rounded-[2rem] border border-brand-gold/20 bg-brand-ink p-5 text-white shadow-soft">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">Lychnidia</p>
          <h1 className="mt-2 text-3xl font-black">Menu admin</h1>
          <p className="mt-2 text-sm text-white/70">
            {categoryCount} categories · {productCount} products
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20">
            MK menu
          </Link>
          <Link href="/en" className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/20">
            EN menu
          </Link>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="rounded-full bg-brand-gold px-4 py-2 text-sm font-black text-brand-ink transition hover:bg-white disabled:opacity-60"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
