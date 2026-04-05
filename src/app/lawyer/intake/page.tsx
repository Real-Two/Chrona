"use client";

import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { AudioRecorder } from "@/components/ingestion/AudioRecorder";
import { EvidenceUploader } from "@/components/ingestion/EvidenceUploader";
import { WitnessForm } from "@/components/ingestion/WitnessForm";
import { MediaPipeTracker } from "@/components/ingestion/MediaPipeTracker";
import { BNSMappingPanel } from "@/components/legal/BNSMappingPanel";
import { CaseReportPanel } from "@/components/legal/CaseReportPanel";
import { useChronaStore } from "@/lib/store";
import { UnifiedTimeline } from "@/components/timeline/UnifiedTimeline";
import { 
  LayoutDashboard, FileText, Users, Activity, Gavel, 
  ShieldCheck, Clock, CheckCircle2, AlertCircle, Scale 
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export default function IntakeDashboard() {
  const [activeTab, setActiveTab] = useState("session");
  const { cases, activeCaseId, updateCaseStatus } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);

  if (!activeCase) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center text-slate-200 shadow-xl border border-slate-100">
           <Gavel size={40} />
        </div>
        <div className="text-center space-y-2">
           <h2 className="text-3xl font-normal text-slate-900 tracking-tighter uppercase font-serif">No Active Docket Locked</h2>
           <p className="text-slate-400 font-medium uppercase tracking-widest text-[10px]">Please select a case from the catalog to initiate protocols.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12 w-full p-6 lg:p-10 min-h-screen gradient-bg font-sans">
      
      {/* Case Lifecycle Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 pb-10 border-b-2 border-slate-100">
         <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-slate-900/20 shrink-0">
               <Gavel size={28} />
            </div>
            <div className="flex flex-col gap-2">
               <div className="flex items-center gap-3">
                  <span className="label-caps px-3 py-1 bg-slate-100 rounded-full text-slate-400">{activeCase.id}</span>
                  {activeCase.status === 'Active' ? (
                    <span className="label-caps px-3 py-1 bg-slate-900 text-white rounded-full flex items-center gap-2 italic-none">
                      <CheckCircle2 size={10} /> Active Docket
                    </span>
                  ) : (
                    <span className="label-caps px-3 py-1 bg-slate-200 text-slate-500 rounded-full flex items-center gap-2 italic-none">
                      <AlertCircle size={10} /> Inactive Status
                    </span>
                  )}
               </div>
               <h1 className="text-4xl font-normal text-slate-900 tracking-tighter uppercase font-serif leading-none italic-none">
                  {activeCase.caseTitle}
               </h1>
            </div>
         </div>
         <div className="flex items-center gap-6 bg-white px-8 py-5 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-medium text-slate-400 tracking-wide">Docket lifecycle</span>
               <span className="text-sm font-semibold text-slate-900">
                  {activeCase.status === 'Active' ? 'Active ingestion' : 'Paused'}
               </span>
            </div>
            <div className="w-[1px] h-10 bg-slate-100" />
            <Switch 
               checked={activeCase.status === 'Active'}
               onCheckedChange={(checked: boolean) => updateCaseStatus(activeCase.id, checked ? 'Active' : 'Inactive')}
               className="data-[state=checked]:bg-slate-900"
            />
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Main Interface */}
        <div className={`${activeTab === 'session' ? 'lg:col-span-8' : 'lg:col-span-12'} flex flex-col gap-8`}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex items-center justify-between border-b-2 border-slate-100 mb-12 overflow-x-auto no-scrollbar">
            <TabsList className="bg-transparent h-auto p-0 gap-10">
              {['session', 'vault', 'witness', 'timeline', 'report'].map((tab) => (
                <TabsTrigger 
                  key={tab}
                  value={tab} 
                  className="!rounded-none !border-0 !border-b-[4px] !border-b-transparent px-1 py-6 text-xl font-black tracking-tighter uppercase text-slate-300 data-[active]:!border-b-slate-900 data-[active]:!bg-transparent data-[active]:text-slate-900 data-[active]:drop-shadow-[0_1px_8px_rgba(15,23,42,0.15)] hover:text-slate-500 transition-all font-sans outline-none focus-visible:outline-none !ring-0 focus-visible:!ring-0 !shadow-none"
                >
                  {tab === 'session' ? 'Intake Stream' : 
                   tab === 'vault' ? 'Evidence Vault' : 
                   tab === 'witness' ? 'Witnesses' : 
                   tab === 'timeline' ? 'Timeline' : 'Report'}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
            
            <AnimatePresence mode="wait">
               <TabsContent key={activeTab} value={activeTab} className="mt-0 outline-none">
                  <div className="soft-glass p-12 rounded-[4rem] border border-white/60 shadow-2xl shadow-slate-200/40">
                    {activeTab === "session" && <AudioRecorder />}
                    {activeTab === "vault" && <EvidenceUploader />}
                    {activeTab === "witness" && <WitnessForm />}
                    {activeTab === "timeline" && <UnifiedTimeline />}
                    {activeTab === "report" && <CaseReportPanel />}
                  </div>
               </TabsContent>
            </AnimatePresence>
          </Tabs>
        </div>

        {/* Sidebar Tracking Panels — only on Intake Stream */}
        {activeTab === 'session' && (
        <div className="lg:col-span-4 sticky top-24 flex flex-col gap-10">
           <div className="flex flex-col gap-6">
              <h3 className="label-caps text-slate-400 pl-4 flex items-center gap-3 italic-none">
                <Activity size={14} /> Biometric Intelligence
              </h3>
              <MediaPipeTracker isSessionActive={activeTab === "session" && activeCase.status === 'Active'} />
           </div>

           <div className="soft-glass p-12 rounded-[4rem] border border-white/60 shadow-xl flex flex-col gap-10">
              <h4 className="label-caps text-slate-400 flex items-center gap-3 italic-none">
                <ShieldCheck size={16} className="text-slate-900" />
                Case Integrity Hash
              </h4>
              <div className="space-y-8">
                 {[
                   { label: "Blockchain", val: "Polygon Mumbai", status: "Connected" },
                   { label: "Encryption", val: "AES-256-GCM", status: "Magistrate Grade" },
                   { label: "Compliance", val: "BNSS-2023", status: "Verified" }
                 ].map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-2 pb-8 border-b border-slate-50 last:border-0 last:pb-0">
                       <div className="flex justify-between items-center">
                          <span className="label-caps text-slate-300 italic-none">{stat.label}</span>
                          <span className="label-caps px-4 py-1.5 bg-slate-100 rounded-full text-slate-900 italic-none">{stat.status}</span>
                       </div>
                       <span className="text-lg font-black text-slate-800 tracking-tighter uppercase italic-none">{stat.val}</span>
                    </div>
                 ))}
              </div>
           </div>
        </div>
        )}
      </div>
    </div>
  );
}
