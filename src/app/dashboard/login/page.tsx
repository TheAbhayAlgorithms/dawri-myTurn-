"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";

export default function BarberLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleDemoLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email) {
      setError("Enter your barber email to continue.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <header className="border-b border-[#E7E5E0] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-4">
          <BrandLogo size="sm" />
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="rounded-3xl bg-white p-6 border border-[#E7E5E0] shadow-sm space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F1F1A]">
              Barber Sign In
            </h1>
            <p className="text-sm text-[#6B7280] mt-1">
              Manage your shop queue, walk-ins, and settings.
            </p>
          </div>

          <form onSubmit={handleDemoLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="barber@abukhaled.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-3 text-sm focus:border-[#0B3D2E] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] px-4 py-3 text-sm focus:border-[#0B3D2E] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-2xl bg-[#0B3D2E] py-3.5 text-sm font-bold text-white hover:bg-[#14533F] cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="pt-2 border-t border-[#E7E5E0] text-center">
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-[#0B3D2E] hover:underline"
            >
              Open Demo Dashboard (Abu Khaled Barbers) →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
