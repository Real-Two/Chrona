"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useChronaStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileCode, ShieldCheck, FileText, ImageIcon, Video } from "lucide-react";

export function EvidenceUploader() {
  const { addEvidence, cases, activeCaseId, searchQuery } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);
  const evidence = activeCase?.evidence || [];
  const [isUploading, setIsUploading] = useState(false);

  const filteredEvidence = evidence.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    // Simulate real hashing
    setTimeout(() => {
      addEvidence({
        id: Math.random().toString(36).substring(7),
        name: file.name,
        type: file.type.split('/')[1]?.toUpperCase() || 'FILE',
        hash: 'SHA256:' + Math.random().toString(16).substring(2, 42).toUpperCase(),
        timestamp: Date.now()
      });
      
      setIsUploading(false);
      toast.success("Security Hash Generated", {
         description: `${file.name} committed to chain ledger.`
      });
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="relative group h-72 bg-slate-50 border-4 border-dashed border-slate-100 hover:border-slate-400 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden rounded-[3rem]">
        <input 
          type="file" 
          className="absolute inset-0 opacity-0 cursor-pointer z-10" 
          onChange={onFileChange}
          disabled={isUploading}
        />
        <AnimatePresence mode="wait">
          {isUploading ? (
            <motion.div 
               key="uploading"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="flex flex-col items-center gap-4"
            >
               <div className="w-14 h-14 border-4 border-slate-100 border-t-slate-500 rounded-full animate-spin" />
               <p className="text-sm font-bold text-slate-600 uppercase tracking-widest">Hashing Artifact...</p>
            </motion.div>
          ) : (
            <motion.div 
               key="idle"
               className="flex flex-col items-center gap-6 group-hover:scale-105 transition-transform duration-500"
            >
               <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-lg group-hover:text-slate-500 transition-colors">
                  <Upload size={32} />
               </div>
               <div className="text-center px-4">
                  <p className="text-2xl font-bold text-slate-800 tracking-tight">Access Evidence Vault</p>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Magistrate-grade ingestion</p>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredEvidence.map((item) => (
            <motion.div 
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-7 rounded-[2.5rem] border border-slate-50 flex flex-col gap-5 relative group hover:shadow-xl hover:shadow-slate-200/50 transition-all"
            >
              <div className="flex items-start justify-between">
                 <div className="w-10 h-10 bg-slate-50 flex items-center justify-center rounded-2xl text-slate-400 group-hover:text-slate-500 group-hover:bg-slate-100 transition-colors">
                    <FileCode size={20} />
                 </div>
                 <Badge className="bg-slate-100 text-slate-600 border-slate-200 rounded-full px-3 py-1 font-bold text-[10px] uppercase">{item.type}</Badge>
              </div>
              
              <div>
                 <p className="text-base font-bold truncate pr-4 text-slate-800 tracking-tight">{item.name}</p>
                 <div className="flex items-center gap-2 mt-2">
                    <ShieldCheck size={12} className="text-slate-500" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Verified Chain Secure</span>
                 </div>
              </div>

              <div className="text-[10px] font-mono text-slate-300 truncate mt-2 bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
                {item.hash}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filteredEvidence.length === 0 && evidence.length > 0 && (
           <div className="col-span-full py-10 text-center opacity-30">
              <p className="text-sm font-bold uppercase tracking-widest text-slate-400">No objects match your search</p>
           </div>
        )}
      </div>
    </div>
  );
}
