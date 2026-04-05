"use client";

import React, { useState, useEffect } from 'react';
import { useChronaStore, Case } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, Gavel, User, ChevronRight, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useRouter } from 'next/navigation';

const TEAL = '#1D9E75';
const TEAL_LIGHT = '#E1F5EE';
const TEAL_TEXT = '#0F6E56';

const cardEntrance = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.16, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
  })
};

// Progress ring component
function ProgressRing({ progress, size = 48 }: { progress: number; size?: number }) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (progress / 100) * circumference);
    }, 200);
    return () => clearTimeout(timer);
  }, [progress, circumference]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={TEAL_LIGHT} strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={radius} fill="none"
          stroke={TEAL} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.4s ease-out' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[12px] font-medium" style={{ color: TEAL }}>
        {Math.round(progress)}%
      </span>
    </div>
  );
}

export default function CaseCatalog() {
  const { cases, createCase, setActiveCase, searchQuery, setSearchQuery } = useChronaStore();
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [newCaseName, setNewCaseName] = useState("");
  const [newSurvivorName, setNewSurvivorName] = useState("");
  const router = useRouter();

  const filteredCases = cases.filter(c => 
    c.caseTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.survivorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateCase = () => {
    if (!newCaseName || !newSurvivorName) return;
    createCase({ caseTitle: newCaseName, survivorName: newSurvivorName });
    setIsNewCaseModalOpen(false);
    setNewCaseName("");
    setNewSurvivorName("");
  };

  const handleSelectCase = (id: string) => {
    setActiveCase(id);
    router.push('/lawyer/intake');
  };

  const getMilestones = (c: Case) => {
    const total = 4; // docket opened, evidence, testimony, hearing
    let done = 1; // docket always opened
    if (c.evidence.length > 0) done++;
    if (c.transcript.length > 0) done++;
    // hearing: never done yet
    return { done, total, percent: (done / total) * 100 };
  };

  return (
    <div className="container mx-auto px-10 py-16 flex flex-col gap-12 font-sans" style={{ background: '#F9F9F7' }}>
      {/* Header with ambient glow */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b border-slate-100 relative">
        <div className="absolute top-[-30px] right-[-30px] w-[120px] h-[120px] rounded-full pointer-events-none z-0" style={{ background: 'rgba(29,158,117,0.055)' }} />
        <div className="absolute top-[12px] right-[28px] w-[65px] h-[65px] rounded-full pointer-events-none z-0" style={{ background: 'rgba(29,158,117,0.038)' }} />
        <div className="flex flex-col gap-3 relative z-[1]">
           <h1 className="text-5xl font-normal text-slate-900 tracking-[-0.03em] font-serif">Case catalog</h1>
           <p className="text-slate-400 font-medium text-[11px] tracking-wide">Your cases, organized. Every docket, every artifact — in one place.</p>
        </div>
        <div className="flex gap-4 relative z-[1]">
           <Dialog open={isNewCaseModalOpen} onOpenChange={setIsNewCaseModalOpen}>
              <DialogTrigger 
                render={
                  <Button className="h-14 px-8 rounded-2xl text-white text-[11px] font-semibold tracking-wide shadow-lg transition-all hover:shadow-xl" style={{ background: TEAL }}>
                    <Plus size={18} className="mr-3" /> Open a new case
                  </Button>
                }
              />
              <DialogContent className="max-w-md border-none bg-white p-12 rounded-[3rem] shadow-2xl">
                 <DialogHeader>
                    <DialogTitle className="text-2xl font-normal text-slate-900 tracking-[-0.02em] mb-2 font-serif">New case</DialogTitle>
                    <DialogDescription className="text-[12px] text-slate-400 font-medium">Every record is encrypted from the moment it&apos;s created.</DialogDescription>
                 </DialogHeader>
                 <div className="space-y-6 mt-4">
                    <div className="space-y-2">
                       <span className="text-[11px] font-medium text-slate-400 pl-4">Survivor name</span>
                       <Input 
                         placeholder="Enter survivor name..." 
                         className="h-14 rounded-2xl bg-slate-50 border-slate-100 text-sm font-medium pl-6 focus:ring-1 transition-all"
                         style={{ '--tw-ring-color': TEAL } as React.CSSProperties}
                         value={newSurvivorName}
                         onChange={(e) => setNewSurvivorName(e.target.value)}
                       />
                    </div>
                    <div className="space-y-2">
                       <span className="text-[11px] font-medium text-slate-400 pl-4">Case title</span>
                       <Input 
                         placeholder="e.g. Case #102 - Domestic Incident" 
                         className="h-14 rounded-2xl bg-slate-50 border-slate-100 text-sm font-medium pl-6 focus:ring-1 transition-all"
                         style={{ '--tw-ring-color': TEAL } as React.CSSProperties}
                         value={newCaseName}
                         onChange={(e) => setNewCaseName(e.target.value)}
                       />
                    </div>
                    <Button 
                      onClick={handleCreateCase}
                      className="w-full h-14 rounded-2xl text-white text-[12px] font-semibold mt-4 shadow-lg" style={{ background: TEAL }}
                    >
                      Create case
                    </Button>
                 </div>
              </DialogContent>
           </Dialog>
        </div>
      </div>

      {/* Case cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        <AnimatePresence mode="popLayout">
           {filteredCases.map((c, i) => {
             const { done, total, percent } = getMilestones(c);
             return (
               <motion.div 
                 key={c.id}
                 custom={i}
                 initial="hidden"
                 animate="visible"
                 variants={cardEntrance}
                 onClick={() => handleSelectCase(c.id)}
                 className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer relative overflow-hidden"
                 style={{ borderColor: 'rgba(29,158,117,0.06)' }}
                 whileHover={{ borderColor: 'rgba(29,158,117,0.2)' }}
               >
                  <div className="flex flex-col h-full justify-between gap-8">
                     <div className="space-y-6">
                        <div className="flex justify-between items-start">
                           <div className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-sm" style={{ background: TEAL_LIGHT, color: TEAL }}>
                              <Gavel size={26} />
                           </div>
                           <span className="text-[10px] font-medium px-3 py-1.5 rounded-full" style={{ background: c.status === 'Active' ? TEAL_LIGHT : '#f1f5f9', color: c.status === 'Active' ? TEAL_TEXT : '#94a3b8' }}>
                             {c.status}
                           </span>
                        </div>
                        
                        <div className="space-y-2">
                           <h3 className="text-xl font-normal text-slate-900 tracking-[-0.02em] leading-tight group-hover:text-slate-700 transition-colors font-serif">{c.caseTitle}</h3>
                           <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono text-slate-300 tracking-widest">{c.id}</span>
                              <div className="w-1 h-1 rounded-full bg-slate-200" />
                              <span className="text-[10px] text-slate-300 font-medium">Opened {new Date(c.timestamp).toLocaleDateString()}</span>
                           </div>
                        </div>
                     </div>

                     <div className="space-y-6 border-t border-slate-50 pt-8">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-3">
                               <User size={14} className="text-slate-400" />
                               <span className="text-sm font-medium text-slate-700">{c.survivorName}</span>
                            </div>
                            <div className="flex items-center gap-3">
                               <Shield size={14} style={{ color: TEAL }} />
                               <span className="text-[11px] font-medium text-slate-400">{c.evidence.length} Secured evidence</span>
                            </div>
                          </div>
                          <ProgressRing progress={percent} />
                        </div>
                        <div className="text-[11px] text-slate-400 font-medium text-center">{done} of {total} milestones complete</div>
                        
                        <div className="flex items-center justify-between">
                           <div className="flex -space-x-2">
                              {[1,2,3].map(j => (
                                 <div key={j} className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-medium text-slate-400" style={{ background: j <= done ? TEAL_LIGHT : '#f1f5f9' }}>
                                    {j === 3 ? '+' : ''}
                                 </div>
                              ))}
                           </div>
                           <div className="flex items-center gap-2 font-medium text-xs group-hover:translate-x-1 transition-transform" style={{ color: TEAL }}>
                              Open case <ChevronRight size={14} />
                           </div>
                        </div>
                     </div>
                  </div>
               </motion.div>
             );
           })}

           {/* Empathetic empty state */}
           {filteredCases.length === 0 && (
             <div className="col-span-full py-24 flex flex-col items-center gap-5 text-center">
                <div className="w-[36px] h-[36px] rounded-[10px] flex items-center justify-center" style={{ background: '#f1f5f9' }}>
                  <FileText size={18} className="text-slate-300" />
                </div>
                <div className="space-y-2 max-w-[260px]">
                  <h3 className="text-[15px] font-medium text-slate-600">
                    {searchQuery ? 'No matching cases' : 'No cases yet'}
                  </h3>
                  <p className="text-[13px] text-slate-400 leading-[1.6]">
                    {searchQuery 
                      ? `We couldn't find any cases matching "${searchQuery}". Try a different search term.`
                      : 'When a case is opened, it will appear here. Every record is secured from the moment it\'s created.'
                    }
                  </p>
                </div>
                <Button 
                   onClick={() => searchQuery ? setSearchQuery('') : setIsNewCaseModalOpen(true)}
                   className="h-11 px-6 rounded-2xl text-white text-[12px] font-medium mt-2" style={{ background: TEAL }}
                >
                   {searchQuery ? 'Clear search' : 'Open a new case'}
                </Button>
             </div>
           )}
        </AnimatePresence>
      </div>
    </div>
  );
}
