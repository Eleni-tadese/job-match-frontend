import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e4e2db] bg-[#F4F3EE] py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          {/* Brand */}
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#1B1D1B]">
              CareerJournal
            </h2>
            <p className="mt-1 text-xs text-[#6b6f6b]">
              Personal Application Tracker & Resume Match Engine
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap gap-x-8 gap-y-3 font-mono text-[11px] uppercase tracking-wider text-[#6b6f6b]">
            <Link href="#" className="hover:text-[#1B1D1B] transition">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-[#1B1D1B] transition">
              Terms of Service
            </Link>
            <Link href="#" className="hover:text-[#1B1D1B] transition">
              Contact
            </Link>
            <Link href="#" className="hover:text-[#1B1D1B] transition">
              Archive
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-[#e4e2db]/60 pt-6 flex flex-col sm:flex-row items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#6b6f6b]">
          <p>© 2026 CAREERJOURNAL EDITORIAL. ALL RIGHTS RESERVED.</p>
          <p className="mt-2 sm:mt-0">POWERED BY FASTAPI & NEXT.JS</p>
        </div>
      </div>
    </footer>
  );
}
