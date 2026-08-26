"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register(email.trim(), password, fullName.trim());
      router.push("/profile");
    } catch (err: any) {
      setError(err?.message || "Registration failed. Try a different email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-screen flex-col justify-between overflow-hidden bg-[#FAFAF7] text-[#1B1D1B]">
      <Header />

      <main className="flex flex-1 items-center justify-center px-4 py-2">
        <div className="w-full max-w-sm rounded-xl border border-[#e4e2db] bg-white p-6 shadow-xs">
          <div className="text-center mb-5">
            <h1 className="font-display text-2xl font-bold text-[#1B1D1B]">
              Create Account
            </h1>
            <p className="mt-1 text-xs text-[#6b6f6b]">
              Join CareerJournal to track your applications across any device.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-md border border-[#B5533C]/30 bg-[#FAF0ED] p-2.5 text-xs text-[#B5533C]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-md border border-[#e4e2db] px-3 py-1.5 text-sm focus:border-[#B8860B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full rounded-md border border-[#e4e2db] px-3 py-1.5 text-sm focus:border-[#B8860B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-[#e4e2db] px-3 py-1.5 text-sm focus:border-[#B8860B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full rounded-md bg-[#B8860B] py-2 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] disabled:opacity-50 transition shadow-xs"
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-5 text-center font-mono text-xs text-[#6b6f6b]">
            Already have an account?{" "}
            <Link href="/login" className="text-[#B8860B] hover:underline font-semibold">
              Log in here
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
