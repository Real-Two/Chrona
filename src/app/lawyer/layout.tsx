"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Gavel, LogOut, Clock } from 'lucide-react';
import { useChronaStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export default function LawyerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setSearchQuery, searchQuery } = useChronaStore();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: 'Dashboard', href: '/lawyer' },
    { name: 'Cases', href: '/lawyer/cases' },
  ];

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#1E293B] flex flex-col selection:bg-slate-200 selection:text-slate-900 overflow-x-hidden font-sans">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-[100] h-20 flex items-center">
        <div className="max-w-[1400px] w-full mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <Link href="/lawyer" className="flex items-center gap-4 group">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-slate-900/20 group-hover:scale-105 transition-transform">
                <Gavel size={20} />
              </div>
              <span className="text-xl font-normal tracking-tighter text-slate-900 uppercase font-serif">CHRONA<span className="text-slate-400 font-medium ml-1 font-sans">LAWYER</span></span>
            </Link>

            <nav className="hidden lg:flex items-center gap-10">
              {navItems.map((item) => (
                <Link 
                  key={item.href}
                  href={item.href} 
                  className={cn(
                    "label-caps transition-all relative py-2 !text-[11px]",
                    pathname === item.href ? "text-slate-900" : "text-slate-300 hover:text-slate-600"
                  )}
                >
                  {item.name}
                  {pathname === item.href && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-900 rounded-full" />
                  )}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {pathname === '/lawyer/cases' && (
            <div className="hidden md:flex items-center gap-4 px-6 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl focus-within:border-slate-400 focus-within:bg-white transition-all shadow-inner group relative">
              <Search size={16} className="text-slate-400 group-focus-within:text-slate-900 transition-colors" />
              <input 
                type="text"
                placeholder="Search case dockets..."
                className="bg-transparent border-none outline-none text-[11px] font-bold text-slate-700 placeholder:text-slate-300 w-48 uppercase tracking-widest"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 text-[9px] font-black text-slate-400 hover:text-slate-900 uppercase tracking-widest transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
            )}
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-red-50 border border-slate-100 hover:border-red-200 rounded-2xl text-slate-400 hover:text-red-500 transition-all"
              title="Sign Out"
            >
              <LogOut size={16} />
              <span className="hidden md:inline text-[10px] font-bold uppercase tracking-widest">Sign Out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1 w-full mx-auto">
        <div className="max-w-[1400px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
