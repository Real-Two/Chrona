"use client";

import React from 'react';
import { useChronaStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Shield, Gavel, Scale, Database, Clock, 
  Map, UserCircle2, ShieldCheck, Activity, Award, Briefcase, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function JudgeDashboard() {
  const { cases, activeCaseId, searchQuery } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId) || cases[0]; // Fallback to first case for demo if needed

  const transcript = activeCase?.transcript || [];
  const evidence = activeCase?.evidence || [];
  const witnesses = activeCase?.witnesses || [];

  const averageConfidence = transcript.length > 0 
    ? (transcript.reduce((acc, t) => acc + t.confidence, 0) / transcript.length * 100).toFixed(1) 
    : '100.0';

  const filteredEvidence = evidence.filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="container mx-auto px-10 py-16 flex flex-col gap-12 font-sans">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-12 border-b-2 border-slate-100">
        <div className="flex flex-col gap-4">
           <div className="flex items-center gap-4">
              <Badge className="bg-slate-900 text-white rounded-full px-4 h-8 flex items-center justify-center font-bold text-[10px] uppercase shadow-lg shadow-slate-900/10">Active Docket</Badge>
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase whitespace-nowrap">
                {activeCase?.id || "#00-PENDING"}
                <span className="text-slate-400 font-medium ml-3">{activeCase?.caseTitle || "Neutral Adjudication Report"}</span>
              </h2>
           </div>
           <p className="text-slate-500 font-medium max-w-2xl leading-relaxed">
             Aggregated report overview for magistrate review. This document synthesizes biometric integrity, 
             narrative consistency, and statutory relevance for final case adjudication.
           </p>
        </div>
        <div className="flex gap-4">
           <Button className="h-16 px-10 rounded-[2rem] bg-white border-2 border-slate-100 text-slate-800 font-bold hover:bg-slate-50 transition-all shadow-sm">
             <FileText size={20} className="mr-3" /> Export Verdict Brief
           </Button>
           <Button className="h-16 px-10 rounded-[2rem] bg-slate-900 text-white font-bold hover:bg-black transition-all shadow-xl shadow-slate-900/20">
             <Award size={20} className="mr-3" /> Certify Ledger
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Control Column */}
        <div className="lg:col-span-8 flex flex-col gap-10">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between h-56 group"
              >
                 <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                       <Shield size={22} />
                    </div>
                    <Badge variant="ghost" className="text-slate-400 font-black text-[9px] uppercase tracking-widest leading-none">Integrity</Badge>
                 </div>
                 <div className="flex flex-col">
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{averageConfidence}%</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Historical Confidence</span>
                 </div>
              </motion.div>

              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between h-56 group"
              >
                 <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                       <Database size={22} />
                    </div>
                    <Badge variant="ghost" className="text-slate-400 font-black text-[9px] uppercase tracking-widest leading-none">Evidence</Badge>
                 </div>
                 <div className="flex flex-col">
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">{evidence.length}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Verified Artifacts</span>
                 </div>
              </motion.div>

              <motion.div 
                whileHover={{ y: -5 }}
                className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between h-56 group"
              >
                 <div className="flex justify-between items-start">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                       <Map size={22} />
                    </div>
                    <Badge variant="ghost" className="text-slate-400 font-black text-[9px] uppercase tracking-widest leading-none">Law</Badge>
                 </div>
                 <div className="flex flex-col">
                    <span className="text-3xl font-black text-slate-900 tracking-tighter">BNS_MAP_ACTV</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Statutory Linkage</span>
                 </div>
              </motion.div>
           </div>

           <Tabs defaultValue="narration" className="flex flex-col gap-8">
              <TabsList className="bg-slate-100/50 p-2 rounded-[2rem] border border-slate-100 w-fit">
                 <TabsTrigger value="narration" className="h-12 px-8 rounded-full font-bold text-sm tracking-widest uppercase transition-all data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:border-slate-200">Narrative Analysis</TabsTrigger>
                 <TabsTrigger value="biometrics" className="h-12 px-8 rounded-full font-bold text-sm tracking-widest uppercase transition-all data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:border-slate-200">Biometric Overlay</TabsTrigger>
                 <TabsTrigger value="vault" className="h-12 px-8 rounded-full font-bold text-sm tracking-widest uppercase transition-all data-[state=active]:bg-white data-[state=active]:shadow-lg data-[state=active]:border-slate-200">Vault Ledger</TabsTrigger>
              </TabsList>

              <AnimatePresence mode="wait">
                 <TabsContent value="narration" className="mt-0">
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col gap-8"
                    >
                       <div className="flex flex-col gap-6">
                          {transcript.length === 0 ? (
                            <div className="p-24 bg-white border-4 border-dashed border-slate-50 rounded-[3rem] text-center opacity-30 shadow-inner">
                               <p className="text-xl font-bold text-slate-400">No narrative data committed for this case.</p>
                            </div>
                          ) : (
                            transcript.map((seg, i) => (
                              <div key={seg.id} className="bg-white p-10 rounded-[3rem] border border-slate-50 shadow-sm flex gap-8 items-start hover:shadow-xl hover:shadow-slate-200/40 transition-all group">
                                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0 text-slate-300">
                                    <span className="text-xs font-black">0{i+1}</span>
                                 </div>
                                 <div className="flex-1 flex flex-col gap-6">
                                    <p className="text-2xl font-medium text-slate-700 leading-relaxed capitalize">"{seg.text}"</p>
                                    <div className="flex items-center gap-6 border-t border-slate-50 pt-6">
                                       <div className="flex items-center gap-2">
                                          <ShieldCheck size={14} className="text-slate-400" />
                                          <span className="text-[10px] font-bold text-slate-900 leading-none">
                                            {seg.confidence > 0.9 ? 'Magistrate-Grade Accuracy' : seg.confidence > 0.7 ? 'Standard Match' : 'Unconfirmed Transcription'}
                                          </span>
                                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2 border-l border-slate-100">({Math.floor(seg.confidence * 100)}% Confidence)</span>
                                       </div>
                                       <div className="flex items-center gap-2">
                                          <Clock size={14} className="text-slate-400" />
                                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(seg.timestamp).toLocaleTimeString()}</span>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                            ))
                          )}
                       </div>
                    </motion.div>
                 </TabsContent>

                 <TabsContent value="biometrics" className="mt-0">
                    <div className="bg-white p-12 rounded-[4rem] border border-slate-50 shadow-sm flex flex-col gap-12">
                       <div className="flex items-center justify-between">
                          <div className="flex flex-col gap-1">
                             <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Emotional Displacement Feed</h4>
                             <p className="text-slate-400 font-medium text-sm tracking-tight uppercase">Aggregate biometric distress timeline</p>
                          </div>
                          <Badge className="bg-rose-50 text-rose-600 border-rose-100 rounded-full h-10 px-6 font-black text-[10px] uppercase">Neutral Observer Protocol</Badge>
                       </div>
                       
                       <div className="h-[400px] w-full bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200/50 flex items-center justify-center relative overflow-hidden group">
                          {/* Visualizing a distress wave */}
                          <div className="absolute inset-0 opacity-10 pointer-events-none">
                             <svg width="100%" height="100%" className="fill-none stroke-current text-slate-900 stroke-2 opacity-10">
                                <path d="M0,200 Q100,50 200,200 T400,200 T600,200 T800,50 T1000,200" />
                             </svg>
                          </div>
                          <div className="flex flex-col items-center gap-4 group-hover:scale-105 transition-transform duration-500">
                             <div className="w-20 h-20 bg-white rounded-[2rem] flex items-center justify-center shadow-2xl text-slate-400">
                                <Activity size={36} />
                             </div>
                             <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Aggregate Biometric Data Locked</p>
                          </div>
                       </div>
                    </div>
                 </TabsContent>

                 <TabsContent value="vault" className="mt-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                       {filteredEvidence.map((e) => (
                          <div key={e.id} className="bg-white p-10 rounded-[3rem] border border-slate-50 shadow-sm flex flex-col gap-6 relative group hover:border-slate-300 transition-all">
                             <div className="flex items-center justify-between">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-sm">
                                   <FileText size={22} />
                                </div>
                                <Badge className="bg-slate-50 text-slate-500 border-slate-100 rounded-full h-8 px-4 font-black text-[9px] uppercase">{e.type}</Badge>
                             </div>
                             <div className="flex flex-col">
                                <span className="text-xl font-black text-slate-800 tracking-tighter uppercase">{e.name}</span>
                                <span className="text-[10px] font-mono text-slate-300 mt-2 truncate bg-slate-50 p-3 rounded-2xl border border-slate-100">{e.hash}</span>
                             </div>
                          </div>
                       ))}
                       {filteredEvidence.length === 0 && (
                          <div className="col-span-full p-24 bg-white border-2 border-dashed border-slate-50 rounded-[3rem] text-center opacity-30 shadow-inner">
                             <p className="text-xl font-bold text-slate-400">No physical artifacts found in this vault.</p>
                          </div>
                       )}
                    </div>
                 </TabsContent>
              </AnimatePresence>
           </Tabs>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-10">
           <div className="bg-slate-900 p-12 rounded-[4rem] text-white shadow-2xl shadow-slate-900/40 relative overflow-hidden flex flex-col gap-8 group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-[0.03] rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="flex items-center gap-4">
                 <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white backdrop-blur-xl border border-white/10">
                    <Gavel size={26} />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-2xl font-black tracking-tighter uppercase">Judicial Link</span>
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em] leading-none">Neutral Territory</span>
                 </div>
              </div>
              <div className="space-y-4">
                 <p className="text-sm font-medium text-slate-400 leading-relaxed">
                   Adjudication status is currently pending magistrate review. All narrative data has been cross-referenced successfully.
                 </p>
                 <div className="h-[1px] w-full bg-white/10" />
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Case Viability</span>
                    <span className="text-xl font-black text-slate-100 tabular-nums">HIGH_VERF</span>
                 </div>
              </div>
              <Button className="bg-white text-slate-900 h-14 w-full rounded-2xl font-bold hover:bg-slate-100 transition-all shadow-xl group-hover:scale-105 duration-300">
                 Draft Preliminary Verdict
              </Button>
           </div>

           <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col gap-8">
              <div className="flex items-center justify-between">
                 <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Witness Log</h4>
                 <Badge className="bg-slate-50 text-slate-500 rounded-full h-8 px-4 font-black text-[9px] uppercase">{witnesses.length} Active</Badge>
              </div>
              <div className="flex flex-col gap-6">
                 {witnesses.map((w) => (
                    <div key={w.id} className="flex flex-col gap-4 p-6 bg-slate-50 border border-slate-100 rounded-[2.5rem] group hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 transition-all cursor-pointer">
                       <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm group-hover:bg-slate-900 group-hover:text-white transition-all">
                                <UserCircle2 size={20} />
                             </div>
                             <div className="flex flex-col">
                                <span className="text-base font-bold text-slate-800 tracking-tight">{w.name}</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{w.relationship}</span>
                             </div>
                          </div>
                          <ChevronRight size={16} className="text-slate-200 group-hover:text-slate-900 transition-colors" />
                       </div>
                    </div>
                 ))}
                 {witnesses.length === 0 && (
                    <div className="p-10 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[2.5rem] text-center opacity-20">
                       <p className="text-[10px] font-bold uppercase tracking-widest">No witness accounts archived.</p>
                    </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
