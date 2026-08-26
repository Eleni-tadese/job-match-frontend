"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Header() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = [
    { name: "Dashboard", href: "/dashboard" },
    { name: "Discover Jobs", href: "/discover" },
    { name: "Resume Matcher", href: "/match" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#e4e2db] bg-[#FAFAF7]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center gap-2">
          <span className="font-display text-2xl font-bold tracking-tight text-[#1B1D1B] group-hover:text-[#B8860B] transition">
            CareerJournal
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative font-mono text-xs uppercase tracking-wider transition ${
                  isActive
                    ? "font-semibold text-[#1B1D1B]"
                    : "text-[#6b6f6b] hover:text-[#1B1D1B]"
                }`}
              >
                {item.name}
                {isActive && (
                  <span className="absolute -bottom-2 left-0 right-0 h-[2px] bg-[#B8860B]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions & User Account */}
        <div className="flex items-center gap-4 font-mono text-xs">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-[#e4e2db] bg-white px-3 py-1.5 text-[#1B1D1B] hover:border-[#B8860B] transition"
              >
                <span className="h-2 w-2 rounded-full bg-[#2F6F6B]" />
                <span>{user.full_name || user.email.split("@")[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="text-[#6b6f6b] uppercase tracking-wider hover:text-[#B5533C] transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-[#1B1D1B] uppercase tracking-wider hover:text-[#B8860B] transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#B8860B] px-3.5 py-1.5 uppercase tracking-wider text-white hover:bg-[#96700a] transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
