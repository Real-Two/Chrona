"use client";

import React from 'react';
import Link from 'next/link';
import { Search, Bell, Gavel, FileText, Database, Shield } from 'lucide-react';
import { useChronaStore } from '@/lib/store';

export default function JudgeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const setSearchQuery = useChronaStore((state) => state.setSearchQuery);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex flex-col selection:bg-slate-200 selection:text-slate-900 overflow-x-hidden">
      <header className="bg-white/90 backdrop-blur-2xl border-b border-slate-100 sticky top-0 z-[100] h-24 flex items-center shadow-sm">
        <div className="container mx-auto px-10 flex items-center justify-between">
          <div className="flex items-center gap-12">
            <Link href="/judge" className="flex items-center gap-4 group">
              <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-900/20 group-hover:scale-105 transition-transform duration-300">
                <Gavel size={28} />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tighter text-slate-900 uppercase">CHRONA<span className="text-slate-400 font-medium ml-1">MAGISTRATE</span></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] leading-none">Judicial Oversight v4.0</span>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-10">
              <Link href="/judge" className="text-sm font-bold text-slate-900 uppercase tracking-widest border-b-2 border-slate-900 pb-1">Case Briefs</Link>
              <Link href="/judge" className="text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest">Evidence Vault</Link>
              <Link href="/judge" className="text-sm font-bold text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest">Archives</Link>
            </nav>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-4 px-6 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus-within:border-slate-400 focus-within:bg-white transition-all shadow-inner group">
              <Search size={18} className="text-slate-400 group-focus-within:text-slate-900 transition-colors" />
              <input 
                type="text"
                placeholder="Search case artifacts..."
                className="bg-transparent border-none outline-none text-sm font-bold text-slate-700 placeholder:text-slate-300 w-64"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-6 border-l border-slate-200 pl-8">
              <div className="relative cursor-pointer group">
                 <Bell size={22} className="text-slate-400 group-hover:text-slate-900 transition-colors" />
                 <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
              </div>
              <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-200 cursor-pointer hover:bg-white hover:text-slate-900 transition-all shadow-sm">
                 <Shield size={22} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {children}
      </main>

      <footer className="bg-white border-t border-slate-100 py-10">
        <div className="container mx-auto px-10 flex justify-between items-center opacity-50">
           <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Neutral Observation Protocol Active</p>
           <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">© 2024 Chrona Legal Systems</p>
        </div>
      </footer>
    </div>
  );
}
