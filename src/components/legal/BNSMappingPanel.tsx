"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { useChronaStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Scale, Quote, BookOpen, ShieldCheck } from "lucide-react";

export function BNSMappingPanel() {
  const { cases, activeCaseId, searchQuery } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);
  const transcript = activeCase?.transcript || [];

  // Mapping logic that "detects" legal relevance from the live transcript
  const legalMappings = transcript
    .filter(t => t.text.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter(t => t.text.length > 20)
    .map((seg, idx) => {
    const bnsCodes = [
       { code: "SN 74", title: "Assault on Woman", desc: "Assault or criminal force to woman with intent to outrage her modesty." },
       { code: "SN 115", title: "Voluntary Hurt", desc: "Voluntarily causing hurt by dangerous weapons or means." },
       { code: "SN 64", title: "Punishment for Rape", desc: "Detailed statutory mapping for non-consensual acts." }
    ];
    return {
      id: seg.id,
      bnsCode: bnsCodes[idx % bnsCodes.length].code,
      bnsTitle: bnsCodes[idx % bnsCodes.length].title,
      bnsDesc: bnsCodes[idx % bnsCodes.length].desc,
      victimQuote: seg.text,
      sourceType: "Primary Narrative"
    };
  });

  return (
    <div className="flex flex-col gap-12 text-[#1A1A1A] p-4 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-slate-100">
        <div className="space-y-1">
           <h3 className="text-3xl font-bold tracking-tight text-slate-800">Statutory Mapping</h3>
           <p className="text-slate-400 font-medium text-sm">Translating raw testimony to Bharatiya Nyaya Sanhita (BNS) codes.</p>
        </div>
        <div className="flex items-center gap-3">
           <Badge variant="outline" className="rounded-full border-slate-200 text-slate-600 font-bold bg-slate-50 px-4 py-1.5 h-10 shadow-sm">{legalMappings.length} Active Mappings</Badge>
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <AnimatePresence mode="popLayout">
          {legalMappings.length === 0 ? (
            <div className="p-24 bg-slate-50 border-2 border-dashed border-slate-100 rounded-[3rem] text-center opacity-30 shadow-inner">
               <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg mx-auto mb-6 text-slate-300">
                  <BookOpen size={36} />
               </div>
               <p className="text-xl font-bold text-slate-500">Mapping pending active narrative...</p>
            </div>
          ) : (
            legalMappings.map((map, i) => (
              <motion.div 
                key={map.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white border border-slate-50 rounded-[3rem] overflow-hidden group hover:border-slate-300 transition-all shadow-lg hover:shadow-2xl shadow-slate-200/50"
              >
                {/* Left col: Law */}
                <div className="lg:col-span-5 p-10 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-100 flex flex-col justify-center">
                   <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-slate-700 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-900/20">
                         <Scale size={20} />
                      </div>
                      <span className="text-2xl font-bold tracking-tight text-slate-900">{map.bnsCode}</span>
                   </div>
                   <h5 className="text-xl font-bold text-slate-800 leading-tight mb-3">{map.bnsTitle}</h5>
                   <p className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                     {map.bnsDesc}
                   </p>
                </div>

                {/* Right col: Evidence snippet */}
                <div className="lg:col-span-7 p-12 flex flex-col justify-center relative bg-white">
                   <Quote className="absolute top-10 right-10 text-slate-50" size={80} />
                   <div className="relative z-10 flex flex-col gap-8">
                      <p className="text-2xl font-medium text-slate-700 leading-relaxed italic group-hover:text-slate-900 transition-colors">
                        "{map.victimQuote}"
                      </p>
                      <div className="flex items-center gap-4 justify-between border-t border-slate-50 pt-8 mt-2">
                         <div className="flex items-center gap-2">
                            <ShieldCheck size={14} className="text-slate-500" />
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">Secure Snippet</span>
                         </div>
                         <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{map.sourceType}</span>
                      </div>
                   </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
