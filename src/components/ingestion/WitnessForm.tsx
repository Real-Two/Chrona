"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useChronaStore } from "@/lib/store";
import { UserPlus, ShieldCheck, Database, Scale, UserCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export function WitnessForm() {
  const { addWitness, cases, activeCaseId, searchQuery } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);
  const witnesses = activeCase?.witnesses || [];
  const [formData, setFormData] = useState({
    name: "",
    relationship: "",
    statement: ""
  });

  const filteredWitnesses = witnesses.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.relationship.toLowerCase().includes(searchQuery.toLowerCase()) ||
    w.statement.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.statement) return;
    
    addWitness({
      id: Math.random().toString(36).substring(7),
      ...formData,
      timestamp: Date.now()
    });
    
    setFormData({ name: "", relationship: "", statement: "" });
    toast.success("Deposition Archived", {
      description: `Witness account for ${formData.name} secured.`
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col gap-10"
      >
        <div className="flex flex-col gap-3">
          <h3 className="text-3xl font-bold tracking-tight text-slate-900">Third-Party Record</h3>
          <p className="text-slate-500 font-medium leading-relaxed max-w-md">
            Witness accounts are siloed from the primary narrative. The neural engine will cross-reference 
            this against the victim&apos;s timeline autonomously.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          <div className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Full Deposition Name</label>
              <input 
                placeholder="WITNESS NAME"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 p-6 rounded-2xl border-2 border-slate-50 focus:border-slate-400 focus:bg-white transition-all outline-none font-bold text-lg text-slate-800"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Relationship to Case</label>
              <input 
                placeholder="RELATIONSHIP"
                value={formData.relationship}
                onChange={e => setFormData({...formData, relationship: e.target.value})}
                className="w-full bg-slate-50 p-6 rounded-2xl border-2 border-slate-50 focus:border-slate-400 focus:bg-white transition-all outline-none font-bold text-slate-700"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Detailed Statement</label>
              <textarea 
                placeholder="Enter witness statement..."
                rows={8}
                value={formData.statement}
                onChange={e => setFormData({...formData, statement: e.target.value})}
                className="w-full bg-slate-50 p-8 rounded-[2rem] border-2 border-slate-50 focus:border-slate-400 focus:bg-white transition-all outline-none font-medium text-lg leading-relaxed text-slate-700 resize-none shadow-inner"
              />
            </div>
          </div>

          <Button 
            type="submit"
            className="h-16 rounded-[2rem] bg-slate-900 text-white hover:bg-black font-bold text-base shadow-xl shadow-slate-900/10"
          >
            <UserPlus size={20} className="mr-3" /> Commit to Data Vault
          </Button>
        </form>
      </motion.div>

      <div className="flex flex-col gap-8">
         <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">Active Deposition Archives</h4>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">{filteredWitnesses.length} Records</span>
         </div>
         
         <div className="flex flex-col gap-6 max-h-[700px] overflow-y-auto pr-2 no-scrollbar">
            <AnimatePresence mode="popLayout">
               {filteredWitnesses.map((w) => (
                  <motion.div 
                    key={w.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white p-8 rounded-[2.5rem] border border-slate-50 shadow-sm relative group hover:border-slate-300 transition-colors"
                  >
                     <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 group-hover:bg-slate-100 group-hover:text-slate-500 transition-colors">
                              <UserCircle2 size={24} />
                           </div>
                           <div className="flex flex-col">
                              <span className="text-18 font-bold text-slate-800 tracking-tight">{w.name}</span>
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{w.relationship}</span>
                           </div>
                        </div>
                        <ShieldCheck size={20} className="text-slate-400" />
                     </div>
                     <p className="text-slate-600 font-medium leading-relaxed line-clamp-4">"{w.statement}"</p>
                  </motion.div>
               ))}
            </AnimatePresence>

            {filteredWitnesses.length === 0 && witnesses.length > 0 && (
              <div className="p-20 text-center opacity-30">
                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No depositions match your search</p>
              </div>
            )}
            {witnesses.length === 0 && (
              <div className="p-20 text-center bg-slate-50/50 rounded-[3rem] border-2 border-dashed border-slate-100 opacity-20">
                 <p className="text-sm font-bold text-slate-400">Witness statements will be archived here.</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
}
