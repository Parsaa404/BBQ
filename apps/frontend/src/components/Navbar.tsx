import React from 'react';
import { Flame } from 'lucide-react';
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-zinc-900/60 bg-zinc-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-18 items-center justify-between">
          {/* Logo Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600/10 border border-orange-500/20 text-orange-500 shadow-[0_0_15px_rgba(234,88,12,0.15)] group-hover:scale-105 transition-transform duration-200">
              <Flame className="h-5 w-5 fill-orange-500/10" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white md:text-lg">
                SMOKEY <span className="text-orange-500">GRILL</span>
              </span>
              <p className="text-[10px] font-semibold text-zinc-500 tracking-wider uppercase -mt-0.5">
                Authentic Street BBQ
              </p>
            </div>
          </Link>

          {/* Status Indicators */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 sm:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Serving Hot Now
            </div>

            <Link
              href="/admin"
              className="rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-bold text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
