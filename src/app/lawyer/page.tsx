"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useChronaStore } from '@/lib/store';
import { motion } from 'framer-motion';
import { 
  Gavel, ShieldCheck, Activity, Database, Clock, 
  ChevronRight, Scale, Check, Circle, FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// Animated counter hook
function useCountUp(target: number, duration = 1200, delay = 0) {
  const [count, setCount] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (started.current) return;
      started.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        setCount(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, duration, delay]);
  return count;
}

function useCountUpFloat(target: number, duration = 1200, delay = 0) {
  const [count, setCount] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (started.current) return;
      started.current = true;
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(parseFloat((eased * target).toFixed(1)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, duration, delay]);
  return count;
}

const TEAL = '#1D9E75';
const TEAL_LIGHT = '#E1F5EE';

const cardEntrance = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.16, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
  })
};

export default function LawyerDashboard() {
  const { cases, searchQuery } = useChronaStore();
  const [syncTime, setSyncTime] = useState('');
  useEffect(() => { setSyncTime(new Date().toLocaleTimeString()); }, []);

  const filteredCases = cases.filter(c => 
    c.caseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.survivorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalEvidence = cases.reduce((acc, c) => acc + c.evidence.length, 0);
  const totalTestimony = cases.reduce((acc, c) => acc + c.transcript.length, 0);
  const activeCases = cases.filter(c => c.status === 'Active').length;
  
  const stats = [
    { label: 'Active dockets', val: activeCases, icon: Gavel, isPercent: false },
    { label: 'Evidence secured', val: totalEvidence, icon: ShieldCheck, isPercent: false },
    { label: 'Testimony records', val: totalTestimony, icon: Activity, isPercent: false },
    { label: 'Judicial compliance', val: 99.8, icon: Scale, isPercent: true },
  ];

  // Animated counters — delayed by card entrance (i * 160ms + 500ms for entrance)
  const c0 = useCountUp(stats[0].val as number, 1200, 500);
  const c1 = useCountUp(stats[1].val as number, 1200, 660);
  const c2 = useCountUp(stats[2].val as number, 1200, 820);
  const c3 = useCountUpFloat(99.8, 1200, 980);
  const counters = [c0, c1, c2, c3];

  const ledgerItems = [
    'Magistrate Vault', 'BNS Mapping', 'Witness Archives', 'Judicial Reports'
  ];

  return (
    <div className="container mx-auto px-10 py-16 flex flex-col gap-12 font-sans" style={{ background: '#F9F9F7' }}>
      {/* Header with ambient glow */}
      <header className="flex flex-col gap-3 relative">
        <div className="absolute top-[-30px] right-[-30px] w-[120px] h-[120px] rounded-full pointer-events-none z-0" style={{ background: 'rgba(29,158,117,0.055)' }} />
        <div className="absolute top-[12px] right-[28px] w-[65px] h-[65px] rounded-full pointer-events-none z-0" style={{ background: 'rgba(29,158,117,0.038)' }} />
        <h1 className="text-5xl font-normal text-slate-900 tracking-[-0.03em] font-serif relative z-[1]">Judicial overview</h1>
        <p className="text-slate-400 font-medium text-[11px] tracking-wide relative z-[1]">A live view of every active case, secured evidence, and recorded testimony.</p>
      </header>

      {/* Stat cards with breathing underbars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardEntrance}
            className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between h-48 group hover:shadow-xl hover:border-slate-200 transition-all relative overflow-hidden"
          >
             <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-sm" style={{ background: TEAL_LIGHT, color: TEAL }}>
                   <stat.icon size={22} />
                </div>
             </div>
             <div className="space-y-1">
                <span className="text-3xl font-black text-slate-900 tracking-tighter tabular-nums">
                  {stat.isPercent ? `${c3}%` : counters[i]}
                </span>
                <p className="text-[10px] font-medium text-slate-400 tracking-wide">{stat.label}</p>
             </div>
             {/* Accent bar */}
             <div className="absolute bottom-0 left-6 right-6 h-[3px] rounded-full" style={{ background: TEAL, opacity: 0.25 }}>
               <motion.div
                 className="h-full rounded-full"
                 style={{ background: TEAL }}
                 initial={{ width: '0%' }}
                 animate={{ width: '100%' }}
                 transition={{ duration: 1.4, ease: 'easeOut', delay: 0.5 + i * 0.16 }}
               />
             </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
         {/* Left: Case Journey Timeline */}
         <div className="lg:col-span-8 flex flex-col gap-8">
            <div className="bg-white p-12 rounded-[4rem] border border-slate-100 shadow-sm flex flex-col gap-10">
               <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-medium text-slate-400 tracking-wide">Case progress</h3>
                  <Link href="/lawyer/cases">
                     <Button variant="ghost" className="text-[11px] font-medium text-slate-400 hover:text-slate-900 tracking-wide">View all cases <ChevronRight size={14} className="ml-1" /></Button>
                  </Link>
               </div>

               <div className="flex flex-col gap-10">
                  {filteredCases.length === 0 ? (
                    <div className="py-16 text-center flex flex-col items-center gap-4">
                       <div className="w-[36px] h-[36px] rounded-[10px] flex items-center justify-center" style={{ background: '#f1f5f9' }}>
                         <FileText size={18} className="text-slate-300" />
                       </div>
                       <div className="space-y-2 max-w-[260px]">
                         <h3 className="text-[15px] font-medium text-slate-600">No cases yet</h3>
                         <p className="text-[13px] text-slate-400 leading-[1.6]">When a case is opened, it will appear here. Every record is secured from the moment it&apos;s created.</p>
                       </div>
                       <Link href="/lawyer/cases">
                         <Button variant="outline" className="h-11 px-6 rounded-2xl border-slate-200 text-slate-500 text-[12px] font-medium mt-2">Open a new case</Button>
                       </Link>
                    </div>
                  ) : (
                    filteredCases.slice(0, 4).map((c, ci) => {
                      const steps = [
                        { label: 'Docket opened', done: true, time: new Date(c.timestamp).toLocaleDateString() },
                        { label: 'Evidence secured', done: c.evidence.length > 0, time: c.evidence.length > 0 ? `${c.evidence.length} item${c.evidence.length !== 1 ? 's' : ''}` : '—' },
                        { label: 'Testimony recorded', done: c.transcript.length > 0, time: c.transcript.length > 0 ? `${c.transcript.length} segment${c.transcript.length !== 1 ? 's' : ''}` : '—' },
                        { label: 'Case hearing scheduled', done: false, time: '—' },
                      ];
                      return (
                        <motion.div
                          key={c.id}
                          custom={ci}
                          initial="hidden"
                          animate="visible"
                          variants={cardEntrance}
                          className="flex flex-col gap-3"
                        >
                          <div className="flex items-center gap-4 mb-2">
                            <span className="text-base font-semibold text-slate-900">{c.caseTitle}</span>
                            <span className="text-[10px] font-mono text-slate-300">{c.id}</span>
                            <span className="ml-auto text-[10px] font-medium px-3 py-1 rounded-full" style={{ background: c.status === 'Active' ? TEAL_LIGHT : '#f1f5f9', color: c.status === 'Active' ? '#0F6E56' : '#94a3b8' }}>
                              {c.status}
                            </span>
                          </div>
                          <div className="flex items-start gap-0 pl-2">
                            {steps.map((step, si) => (
                              <div key={si} className="flex items-center">
                                <div className="flex flex-col items-center">
                                  <div
                                    className="w-[10px] h-[10px] rounded-full border-2 flex items-center justify-center"
                                    style={{
                                      borderColor: TEAL,
                                      background: step.done ? TEAL : 'transparent',
                                      opacity: step.done ? 1 : (si === steps.length - 1 ? 0.35 : 0.5)
                                    }}
                                  >
                                    {step.done && <Check size={6} className="text-white" />}
                                  </div>
                                  <span className={`text-[11px] mt-2 font-medium ${step.done ? 'text-slate-700' : 'text-slate-400 opacity-45'}`}>
                                    {step.label}
                                  </span>
                                  <span className="text-[10px] text-slate-300 mt-0.5">{step.time}</span>
                                </div>
                                {si < steps.length - 1 && (
                                  <div className="h-[1px] w-12 mx-2 mt-[-18px]" style={{ background: TEAL_LIGHT }} />
                                )}
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      );
                    })
                  )}
               </div>
            </div>
         </div>

         {/* Right: System security (Protocol Ledger) */}
         <div className="lg:col-span-4 flex flex-col gap-10">
            <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-sm flex flex-col gap-10">
               <div className="flex items-center gap-3 px-2">
                  <Database size={18} style={{ color: TEAL }} />
                  <h4 className="text-[11px] font-medium text-slate-400 tracking-wide">System security</h4>
               </div>
               <div className="space-y-8">
                  {ledgerItems.map((item, i) => (
                    <div key={item} className="flex flex-col gap-2 pb-6 border-b border-slate-50 last:border-0 last:pb-0">
                       <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-800">{item}</span>
                          {/* Pulsing teal dot */}
                          <motion.div
                            className="w-2 h-2 rounded-full"
                            style={{ background: TEAL }}
                            animate={{ scale: [1, 0.75, 1], opacity: [1, 0.4, 1] }}
                            transition={{ duration: 2.2, ease: 'easeInOut', repeat: Infinity, delay: i * 0.7 }}
                          />
                       </div>
                       <span className="text-[10px] text-slate-300 font-medium">All records encrypted · last synced {syncTime || '--:--:--'}</span>
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
