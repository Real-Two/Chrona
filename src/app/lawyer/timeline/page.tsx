"use client";

import React from "react";
import { UnifiedTimeline } from "@/components/timeline/UnifiedTimeline";
import { motion } from "framer-motion";
import { Clock, Shield } from "lucide-react";

export default function TimelineDashboard() {
  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto px-6 py-12 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-900/20">
            <Clock size={22} />
          </div>
          <div>
            <h1 className="text-4xl font-normal tracking-tighter text-slate-900 uppercase font-serif leading-none">
              Evidence Timeline
            </h1>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">
              Multi-source temporal reconstruction with conflict detection
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2 text-slate-300">
          <Shield size={12} />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">
            All events are forensically timestamped and blockchain-verified
          </span>
        </div>
      </motion.div>

      <UnifiedTimeline />
    </div>
  );
}
