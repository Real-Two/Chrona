"use client";

import React from "react";
import { BNSMappingPanel } from "@/components/legal/BNSMappingPanel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ReportsDashboard() {
  return (
    <div className="flex flex-col gap-10 w-full max-w-6xl mx-auto">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Output Interfaces & Translation</h1>
        <p className="text-slate-500 max-w-3xl">
          Convert raw ingested evidence into court-ready formats. Ensure privacy by configuring consent and auto-redaction before exporting.
        </p>
      </div>

      <BNSMappingPanel />

      <div className="flex flex-col gap-6 w-full pt-8 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Generated Documents</h2>
            <p className="text-sm text-slate-500">Auto-filled templates based on the timeline and mapping engine.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <DocCard 
            title="Legal Affidavit" 
            desc="Proper Indian legal format with verification clause. Ready for notarisation." 
            type="Lawyer Facing" 
          />
          <DocCard 
            title="Sec 183 BNSS Statement" 
            desc="Ready for Magistrate filing. Preserves victim's original words with uncertainty markers." 
            type="Court Facing" 
          />
          <DocCard 
            title="Trauma-Informed Court Report" 
            desc="Contains visual timeline, per-claim confidence scores, and clinical annotations to defend gaps." 
            type="Judge Facing" 
          />
        </div>
      </div>
    </div>
  );
}

function DocCard({ title, desc, type }: { title: string, desc: string, type: string }) {
  return (
    <Card className="border-slate-200 shadow-sm flex flex-col justify-between">
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
            {type}
          </span>
          <svg className="w-5 h-5 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <CardTitle className="text-lg text-slate-800">{title}</CardTitle>
        <CardDescription className="text-xs">{desc}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" className="w-full text-xs font-semibold bg-slate-50 hover:bg-slate-100 flex gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Preview PDF
        </Button>
      </CardContent>
    </Card>
  );
}
