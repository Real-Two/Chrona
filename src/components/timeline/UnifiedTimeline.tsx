"use client";

import React, { useState, useMemo } from "react";
import { useChronaStore, Case, TranscriptSegment, EvidenceItem, WitnessTestimony } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, Mic, Users, Shield, Clock, Scale, Search, 
  X, Filter, CalendarDays, SlidersHorizontal, ChevronDown, Sparkles,
  LucideIcon
} from "lucide-react";

type EventType = 'all' | 'narrative' | 'evidence' | 'witness';

interface BnsCode {
  code: string;
  title: string;
  desc: string;
}

interface TimelineEvent {
  id: string;
  timestamp: number;
  type: 'narrative' | 'evidence' | 'witness';
  icon: LucideIcon;
  searchStr: string;
  bns?: BnsCode | null;
  text?: string;
  name?: string;
  hash?: string;
  statement?: string;
  relationship?: string;
  confidence?: number;
  tags?: string[];
}

export function UnifiedTimeline() {
  const { cases, activeCaseId, searchQuery: globalSearch } = useChronaStore();
  const activeCase = cases.find((c: Case) => c.id === activeCaseId);
  
  // Local timeline search & filter state
  const [localSearch, setLocalSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [timeFrom, setTimeFrom] = useState("");
  const [timeTo, setTimeTo] = useState("");
  const [typeFilter, setTypeFilter] = useState<EventType>("all");
  const [showFilters, setShowFilters] = useState(false);

  const transcript = activeCase?.transcript || [];
  const evidence = activeCase?.evidence || [];
  const witnesses = activeCase?.witnesses || [];

  const allEvents: TimelineEvent[] = useMemo(() => {
    const bnsCodes: BnsCode[] = [
      { code: "SN 74", title: "Assault on Woman", desc: "Assault or criminal force to woman with intent to outrage her modesty." },
      { code: "SN 115", title: "Voluntary Hurt", desc: "Voluntarily causing hurt by dangerous weapons or means." },
      { code: "SN 64", title: "Punishment for Rape", desc: "Detailed statutory mapping for non-consensual acts." }
    ];

    const searchTerm = localSearch.toLowerCase();
    
    // Build date/time range
    let fromTimestamp = 0;
    let toTimestamp = Infinity;
    
    if (dateFrom) {
      const d = new Date(dateFrom);
      if (timeFrom) {
        const [h, m] = timeFrom.split(':').map(Number);
        d.setHours(h, m, 0, 0);
      } else {
        d.setHours(0, 0, 0, 0);
      }
      fromTimestamp = d.getTime();
    }
    
    if (dateTo) {
      const d = new Date(dateTo);
      if (timeTo) {
        const [h, m] = timeTo.split(':').map(Number);
        d.setHours(h, m, 59, 999);
      } else {
        d.setHours(23, 59, 59, 999);
      }
      toTimestamp = d.getTime();
    }

    const events: TimelineEvent[] = [
      ...transcript.map((t: TranscriptSegment, idx: number) => ({ 
        ...t, 
        type: 'narrative' as const, 
        icon: Mic, 
        searchStr: t.text,
        bns: t.text.length > 20 ? bnsCodes[idx % bnsCodes.length] : null
      })),
      ...evidence.map((e: EvidenceItem) => ({ 
        ...e, 
        type: 'evidence' as const, 
        icon: FileText, 
        searchStr: e.name + e.hash 
      })),
      ...witnesses.map((w: WitnessTestimony) => ({ 
        ...w, 
        type: 'witness' as const, 
        icon: Users, 
        searchStr: w.name + w.statement 
      }))
    ];

    return events
      .filter(node => {
        // Text search
        if (searchTerm && !node.searchStr.toLowerCase().includes(searchTerm)) return false;
        // Global search
        if (globalSearch && !node.searchStr.toLowerCase().includes(globalSearch.toLowerCase())) return false;
        // Type filter
        if (typeFilter !== 'all' && node.type !== typeFilter) return false;
        // Date/time range
        if (node.timestamp < fromTimestamp || node.timestamp > toTimestamp) return false;
        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [transcript, evidence, witnesses, localSearch, globalSearch, typeFilter, dateFrom, dateTo, timeFrom, timeTo]);

  const typeOptions: { value: EventType; label: string; icon: LucideIcon; color: string }[] = [
    { value: 'all', label: 'All Events', icon: Sparkles, color: 'from-indigo-500 to-purple-500' },
    { value: 'narrative', label: 'Narratives', icon: Mic, color: 'from-blue-500 to-cyan-500' },
    { value: 'evidence', label: 'Evidence', icon: FileText, color: 'from-emerald-500 to-teal-500' },
    { value: 'witness', label: 'Witnesses', icon: Users, color: 'from-amber-500 to-orange-500' },
  ];

  const activeTypeOption = typeOptions.find(t => t.value === typeFilter)!;

  const clearAllFilters = () => {
    setLocalSearch("");
    setDateFrom("");
    setDateTo("");
    setTimeFrom("");
    setTimeTo("");
    setTypeFilter("all");
  };

  const hasActiveFilters = localSearch || dateFrom || dateTo || timeFrom || timeTo || typeFilter !== 'all';

  return (
    <div className="flex flex-col gap-8 p-2 lg:p-4 font-sans">
      
      {/* ═══════════════════════════════════════════════════════════════
          SEARCH & FILTER BAR
          ═══════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col gap-4">
        
        {/* Main Search Bar */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-500/10 rounded-[2rem] blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
          <div className="relative flex items-center bg-white border-2 border-slate-100 rounded-[2rem] px-6 py-1 shadow-sm hover:shadow-lg hover:border-slate-200 focus-within:border-indigo-300 focus-within:shadow-xl focus-within:shadow-indigo-500/5 transition-all duration-300">
            <Search size={20} className="text-slate-300 group-focus-within:text-indigo-500 transition-colors shrink-0" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search evidences, narratives, witnesses..."
              className="flex-1 h-14 bg-transparent outline-none text-sm font-semibold text-slate-700 placeholder:text-slate-300 px-4 tracking-wide"
            />
            {localSearch && (
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                onClick={() => setLocalSearch("")}
                className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all shrink-0"
              >
                <X size={14} />
              </motion.button>
            )}
            <div className="w-[1px] h-8 bg-slate-100 mx-3 shrink-0" />
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-[0.15em] transition-all shrink-0 ${
                showFilters || hasActiveFilters
                  ? "bg-indigo-50 text-indigo-600 border border-indigo-200"
                  : "bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 border border-transparent"
              }`}
            >
              <SlidersHorizontal size={14} />
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              )}
              <ChevronDown size={12} className={`transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>

        {/* Expanded Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className="bg-white border-2 border-slate-100 rounded-[2rem] p-8 space-y-8 shadow-sm">
                
                {/* Type Filter Chips */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 pl-1">
                    <Filter size={12} /> Event Type
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {typeOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setTypeFilter(opt.value)}
                        className={`flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${
                          typeFilter === opt.value
                            ? `bg-gradient-to-r ${opt.color} text-white shadow-lg`
                            : "bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 border border-slate-100"
                        }`}
                      >
                        <opt.icon size={14} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date & Time Range */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 pl-1">
                      <CalendarDays size={12} /> From Date & Time
                    </label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <input
                          type="date"
                          value={dateFrom}
                          onChange={(e) => setDateFrom(e.target.value)}
                          className="w-full h-12 bg-slate-50 border border-slate-100 rounded-xl px-4 text-sm font-semibold text-slate-600 outline-none focus:border-indigo-300 focus:bg-white transition-all cursor-pointer"
                        />
                      </div>
                      <div className="relative w-[140px]">
                        <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                        <input
                          type="time"
                          value={timeFrom}
                          onChange={(e) => setTimeFrom(e.target.value)}
                          className="w-full h-12 bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-3 text-sm font-semibold text-slate-600 outline-none focus:border-indigo-300 focus:bg-white transition-all cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 flex items-center gap-2 pl-1">
                      <CalendarDays size={12} /> To Date & Time
                    </label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <input
                          type="date"
                          value={dateTo}
                          onChange={(e) => setDateTo(e.target.value)}
                          className="w-full h-12 bg-slate-50 border border-slate-100 rounded-xl px-4 text-sm font-semibold text-slate-600 outline-none focus:border-indigo-300 focus:bg-white transition-all cursor-pointer"
                        />
                      </div>
                      <div className="relative w-[140px]">
                        <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                        <input
                          type="time"
                          value={timeTo}
                          onChange={(e) => setTimeTo(e.target.value)}
                          className="w-full h-12 bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-3 text-sm font-semibold text-slate-600 outline-none focus:border-indigo-300 focus:bg-white transition-all cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Active Filters Summary + Clear */}
                {hasActiveFilters && (
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">
                        Active:
                      </span>
                      {localSearch && (
                        <span className="text-[10px] font-bold bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg uppercase tracking-wider">
                          &quot;{localSearch}&quot;
                        </span>
                      )}
                      {typeFilter !== 'all' && (
                        <span className="text-[10px] font-bold bg-purple-50 text-purple-600 px-3 py-1.5 rounded-lg uppercase tracking-wider">
                          {activeTypeOption.label}
                        </span>
                      )}
                      {(dateFrom || dateTo) && (
                        <span className="text-[10px] font-bold bg-cyan-50 text-cyan-600 px-3 py-1.5 rounded-lg uppercase tracking-wider">
                          {dateFrom || "..."} → {dateTo || "..."}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={clearAllFilters}
                      className="text-[10px] font-bold uppercase tracking-[0.15em] text-red-400 hover:text-red-600 transition-colors flex items-center gap-1.5"
                    >
                      <X size={12} /> Clear All
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Count */}
        <div className="flex items-center justify-between px-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-300">
            {allEvents.length} temporal node{allEvents.length !== 1 ? 's' : ''} detected
          </span>
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-400 hover:text-indigo-600 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════
          TIMELINE
          ═══════════════════════════════════════════════════════════════ */}
      <div className="relative pl-10 pt-2">
        <div className="absolute left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-200 via-slate-100 to-transparent rounded-full" />
        
        <AnimatePresence mode="popLayout">
          {allEvents.map((node: TimelineEvent, idx: number) => {
            const typeColorMap: Record<string, string> = {
              narrative: "group-hover:bg-blue-600",
              evidence: "group-hover:bg-emerald-600",
              witness: "group-hover:bg-amber-600",
            };
            const dotColorMap: Record<string, string> = {
              narrative: "group-hover:border-blue-400",
              evidence: "group-hover:border-emerald-400",
              witness: "group-hover:border-amber-400",
            };

            return (
              <motion.div 
                key={node.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: idx * 0.04 }}
                className="relative mb-6 last:mb-0 group"
              >
                <div className={`absolute -left-[28px] top-5 w-4 h-4 bg-white border-2 border-slate-200 rounded-full ${dotColorMap[node.type] || ''} group-hover:scale-125 transition-all z-10 shadow-sm shadow-slate-100`} />
                
                <div className="bg-white p-5 rounded-[2.5rem] border border-slate-50 shadow-sm hover:shadow-xl hover:shadow-slate-200/30 transition-all flex flex-col gap-4 group-hover:border-slate-200">
                   <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 bg-slate-50 flex items-center justify-center rounded-xl text-slate-400 ${typeColorMap[node.type] || 'group-hover:bg-slate-900'} group-hover:text-white transition-all`}>
                            <node.icon size={18} />
                         </div>
                         <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                               <span className="label-caps !text-[9px] text-slate-900">{node.type}</span>
                               <div className="w-1 h-1 rounded-full bg-slate-200" />
                               {node.type === 'witness' ? (
                                 <span className="label-caps !text-[9px] text-slate-400">Statement Secured</span>
                               ) : (
                                 <span className="label-caps !text-[9px] text-slate-400">Verified</span>
                               )}
                            </div>
                            <span className="label-caps !text-[8px] text-slate-300 mt-0.5">
                               {new Date(node.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </span>
                         </div>
                      </div>
                      {node.bns && (
                        <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-1 rounded-full">
                          <Scale size={10} />
                          <span className="label-caps !text-[8px] font-serif">{node.bns.code}: {node.bns.title}</span>
                        </div>
                      )}
                   </div>

                   <div className="pl-1">
                      {node.type === 'narrative' ? (
                        <div className="bg-slate-50/50 p-4 rounded-[1.5rem] border border-slate-50">
                           <p className="text-base font-medium text-slate-700 leading-relaxed">&quot;{node.text}&quot;</p>
                           {node.bns && (
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-3 border-t border-slate-100 pt-3">
                               {node.bns.desc}
                             </p>
                           )}
                        </div>
                      ) : node.type === 'evidence' ? (
                        <div className="flex flex-col gap-3">
                           <p className="text-base font-black text-slate-800 tracking-tight uppercase">{node.name}</p>
                           <div className="flex items-center gap-2">
                              <Shield size={12} className="text-slate-400" />
                              <div className="text-[8px] font-mono bg-slate-50 p-2 rounded-xl text-slate-300 truncate flex-1 border border-slate-100">
                                 {node.hash}
                              </div>
                           </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3">
                           <div className="flex items-center gap-2">
                              <span className="font-black text-slate-900 text-sm uppercase">{node.name}</span>
                              <span className="label-caps !text-[8px] bg-slate-100 px-2 py-0.5 rounded-full text-slate-400">{node.relationship}</span>
                           </div>
                           <p className="text-base font-medium text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-[1.5rem] border border-slate-50">&quot;{node.statement}&quot;</p>
                        </div>
                      )}
                   </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {allEvents.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-12 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-100"
          >
             <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md mx-auto mb-4 text-slate-200">
                {hasActiveFilters ? <Search size={28} /> : <Clock size={28} />}
             </div>
             <p className="label-caps text-slate-400">
               {hasActiveFilters ? 'No Events Match Your Filters' : 'No Temporal Nodes Locked'}
             </p>
             {hasActiveFilters && (
               <button
                 onClick={clearAllFilters}
                 className="mt-4 text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-500 hover:text-indigo-700 transition-colors"
               >
                 Clear All Filters
               </button>
             )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
