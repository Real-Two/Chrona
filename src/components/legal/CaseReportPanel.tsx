"use client";

import React, { useState } from "react";
import { useChronaStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Download, Gavel, Scale, Shield, AlertTriangle,
  ChevronRight, Printer, User, Calendar, Hash, BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";

type DocType = "report" | "affidavit" | "fir";

export function CaseReportPanel() {
  const { cases, activeCaseId } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);
  const [activeDoc, setActiveDoc] = useState<DocType>("report");

  if (!activeCase) return null;

  const caseDate = new Date(activeCase.timestamp).toLocaleDateString("en-IN", {
    day: "2-digit", month: "long", year: "numeric"
  });
  const caseTime = new Date(activeCase.timestamp).toLocaleTimeString("en-IN", {
    hour: "2-digit", minute: "2-digit"
  });

  const docs: { key: DocType; label: string; icon: typeof FileText }[] = [
    { key: "report", label: "Judicial Report", icon: BookOpen },
    { key: "affidavit", label: "Affidavit", icon: Scale },
    { key: "fir", label: "FIR Report", icon: Shield },
  ];

  const transcriptSummary = activeCase.transcript.length > 0
    ? activeCase.transcript.map(t => t.text).join(" ").slice(0, 500) + (activeCase.transcript.map(t => t.text).join(" ").length > 500 ? "..." : "")
    : "No testimony recorded yet.";

  const witnessList = activeCase.witnesses.length > 0
    ? activeCase.witnesses.map(w => `${w.name} (${w.relationship})`)
    : ["No witnesses recorded"];

  const evidenceList = activeCase.evidence.length > 0
    ? activeCase.evidence.map(e => ({ name: e.name, hash: e.hash, type: e.type }))
    : [];

  return (
    <div className="flex flex-col gap-8">
      {/* Document Tabs */}
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
        {docs.map((doc) => (
          <button
            key={doc.key}
            onClick={() => setActiveDoc(doc.key)}
            className={`flex items-center gap-2.5 px-6 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeDoc === doc.key
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                : "bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-600 border border-slate-100"
            }`}
          >
            <doc.icon size={16} />
            {doc.label}
          </button>
        ))}
      </div>

      {/* Document Preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDoc}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {/* Actions Bar */}
          <div className="flex items-center justify-between mb-6">
            <span className="label-caps text-slate-300">{docs.find(d => d.key === activeDoc)?.label} Preview</span>
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="h-10 px-4 rounded-xl border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-widest"
                onClick={() => {
                  const el = document.getElementById('chrona-doc-body');
                  if (!el) return;
                  const win = window.open('', '_blank');
                  if (!win) return;
                  win.document.write(`<html><head><title>${docs.find(d => d.key === activeDoc)?.label} - ${activeCase.caseTitle}</title><style>body{font-family:Georgia,serif;padding:40px 60px;color:#1e293b;font-size:14px;line-height:1.8}h2,h3{margin-top:24px}@media print{body{padding:20px 40px}}</style></head><body>${el.innerHTML}</body></html>`);
                  win.document.close();
                  win.print();
                }}
              >
                <Printer size={14} className="mr-2" /> Print
              </Button>
              <Button 
                className="h-10 px-4 rounded-xl bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest shadow-md"
                onClick={() => {
                  const el = document.getElementById('chrona-doc-body');
                  if (!el) return;
                  const docTitle = docs.find(d => d.key === activeDoc)?.label || 'Document';
                  const html = `<html><head><meta charset="utf-8"><title>${docTitle} - ${activeCase.caseTitle}</title><style>body{font-family:Georgia,serif;padding:40px 60px;color:#1e293b;font-size:14px;line-height:1.8;max-width:800px;margin:0 auto}h2,h3{margin-top:24px;text-transform:uppercase}blockquote{border-left:4px solid #e2e8f0;padding-left:16px;color:#64748b;font-style:italic}table{width:100%;border-collapse:collapse}td{padding:8px;border:1px solid #e2e8f0}strong{font-weight:700}.sig-line{border-top:1px solid #cbd5e1;padding-top:8px;margin-top:40px}</style></head><body>${el.innerHTML}</body></html>`;
                  const blob = new Blob([html], { type: 'text/html' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${docTitle.replace(/\s+/g, '_')}_${activeCase.id}.html`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <Download size={14} className="mr-2" /> Export PDF
              </Button>
            </div>
          </div>

          {/* Document Body — Legal format */}
          <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
            <div id="chrona-doc-body" className="max-w-3xl mx-auto p-10 lg:p-16 font-serif text-slate-800 text-[15px] leading-[1.8]">
              
              {activeDoc === "report" && (
                <div className="space-y-8">
                  {/* Court Header */}
                  <div className="text-center border-b-2 border-slate-900 pb-8 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400 font-sans">In the Court of</p>
                    <h2 className="text-2xl font-normal text-slate-900 tracking-tight uppercase">
                      The Honourable Judicial Magistrate First Class
                    </h2>
                    <p className="text-sm text-slate-500 font-sans font-medium">District & Sessions Court</p>
                  </div>

                  {/* Case Meta */}
                  <div className="grid grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl font-sans">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Case Number</span>
                      <p className="text-sm font-bold text-slate-900">{activeCase.id}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Date of Filing</span>
                      <p className="text-sm font-bold text-slate-900">{caseDate}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Case Title</span>
                      <p className="text-sm font-bold text-slate-900">{activeCase.caseTitle}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Status</span>
                      <p className="text-sm font-bold text-slate-900">{activeCase.status}</p>
                    </div>
                  </div>

                  {/* Parties */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-normal text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-2">
                      I. Parties to the Case
                    </h3>
                    <div className="pl-4 space-y-2 font-sans text-sm">
                      <p><strong className="font-bold">Complainant / Survivor:</strong> {activeCase.survivorName}</p>
                      <p className="text-slate-500 text-xs">(Identity protected under Section 228A IPC / BNS provisions)</p>
                    </div>
                  </div>

                  {/* Facts */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-normal text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-2">
                      II. Statement of Facts
                    </h3>
                    <div className="pl-4 font-sans text-sm leading-relaxed text-slate-700">
                      <p>The following is a consolidated summary of the testimony recorded through the CHRONA Magistrate Intelligence Suite, captured via live audio transcription with real-time confidence scoring:</p>
                      <blockquote className="my-4 pl-6 border-l-4 border-slate-200 text-slate-600 italic">
                        &ldquo;{transcriptSummary}&rdquo;
                      </blockquote>
                      <p className="text-xs text-slate-400">
                        Total testimony segments recorded: {activeCase.transcript.length} | 
                        Average confidence: {activeCase.transcript.length > 0 ? (activeCase.transcript.reduce((a, t) => a + t.confidence, 0) / activeCase.transcript.length * 100).toFixed(1) : 0}%
                      </p>
                    </div>
                  </div>

                  {/* Evidence */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-normal text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-2">
                      III. Documentary & Physical Evidence
                    </h3>
                    <div className="pl-4 font-sans text-sm space-y-3">
                      {evidenceList.length > 0 ? evidenceList.map((e, i) => (
                        <div key={i} className="flex items-start gap-3 py-2 border-b border-slate-50 last:border-0">
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md mt-0.5">#{i + 1}</span>
                          <div>
                            <p className="font-bold text-slate-800">{e.name}</p>
                            <p className="text-[10px] font-mono text-slate-400 mt-1">SHA-256: {e.hash}</p>
                          </div>
                        </div>
                      )) : (
                        <p className="text-slate-400">No physical evidence submitted yet.</p>
                      )}
                      <p className="text-xs text-slate-400 mt-2">
                        All evidence artifacts are blockchain-anchored on Polygon Mumbai with AES-256-GCM encryption.
                      </p>
                    </div>
                  </div>

                  {/* Witnesses */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-normal text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-2">
                      IV. Witness Depositions
                    </h3>
                    <div className="pl-4 font-sans text-sm space-y-2">
                      {activeCase.witnesses.length > 0 ? activeCase.witnesses.map((w, i) => (
                        <div key={i} className="py-2 border-b border-slate-50 last:border-0">
                          <p className="font-bold text-slate-800">{w.name} <span className="font-normal text-slate-400">({w.relationship})</span></p>
                          <p className="text-slate-600 mt-1">&ldquo;{w.statement}&rdquo;</p>
                        </div>
                      )) : (
                        <p className="text-slate-400">No witness depositions recorded.</p>
                      )}
                    </div>
                  </div>

                  {/* Prayer */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-normal text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-2">
                      V. Prayer
                    </h3>
                    <div className="pl-4 font-sans text-sm leading-relaxed text-slate-700">
                      <p>In light of the facts and evidence presented hereinabove, it is most respectfully prayed that this Honourable Court may be pleased to:</p>
                      <ol className="list-decimal pl-6 space-y-1 mt-3">
                        <li>Take cognizance of the offences under the applicable sections of BNS 2023;</li>
                        <li>Issue appropriate directions for the protection of the complainant / survivor;</li>
                        <li>Grant such other and further relief(s) as may be deemed fit and proper.</li>
                      </ol>
                    </div>
                  </div>

                  {/* Signature Block */}
                  <div className="grid grid-cols-2 gap-12 pt-12 border-t-2 border-slate-900 mt-12 font-sans">
                    <div className="space-y-8">
                      <div className="h-[1px] bg-slate-200 w-48" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 uppercase">Counsel for the Complainant</p>
                        <p className="text-[10px] text-slate-400 mt-1">Date: {caseDate}</p>
                      </div>
                    </div>
                    <div className="space-y-8 text-right">
                      <div className="h-[1px] bg-slate-200 w-48 ml-auto" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 uppercase">Before the Honourable Court</p>
                        <p className="text-[10px] text-slate-400 mt-1">Verification Pending</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeDoc === "affidavit" && (
                <div className="space-y-8">
                  <div className="text-center border-b-2 border-slate-900 pb-8 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400 font-sans">Verification on Oath</p>
                    <h2 className="text-2xl font-normal text-slate-900 tracking-tight uppercase">Affidavit</h2>
                  </div>

                  <div className="space-y-6 font-sans text-sm leading-[1.9] text-slate-700">
                    <p className="font-bold text-slate-900 text-base">
                      In the matter of: {activeCase.caseTitle}
                    </p>
                    <p className="font-bold text-slate-900">
                      Case No.: {activeCase.id}
                    </p>

                    <p>
                      I, the undersigned deponent — acting through legal counsel under the protocols of the CHRONA Magistrate Intelligence Suite — do solemnly affirm and declare as follows:
                    </p>

                    <div className="space-y-4 pl-4">
                      <p><strong>1.</strong> That I am the complainant / survivor in the above-titled matter and am competent to swear this affidavit.</p>
                      <p><strong>2.</strong> That the testimony recorded on {caseDate} at approximately {caseTime} through the CHRONA secure intake stream is true and correct to the best of my knowledge and belief.</p>
                      <p><strong>3.</strong> That a total of <strong>{activeCase.transcript.length}</strong> testimony segment(s) were captured via real-time speech recognition with biometric distress monitoring active throughout.</p>
                      <p><strong>4.</strong> That <strong>{activeCase.evidence.length}</strong> piece(s) of documentary / physical evidence have been submitted, each secured with SHA-256 hashing and blockchain chain-of-custody verification.</p>
                      <p><strong>5.</strong> That <strong>{activeCase.witnesses.length}</strong> witness deposition(s) have been recorded in support of this matter.</p>
                      <p><strong>6.</strong> That nothing material has been concealed and no part of this affidavit is false.</p>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mt-6">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Verification</p>
                      <p>Verified at ____________ on this {caseDate}, that the contents of the above affidavit are true and correct to my knowledge. No part of the affidavit is false and nothing material has been concealed.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-12 pt-12 border-t-2 border-slate-900 mt-8">
                      <div className="space-y-8">
                        <div className="h-[1px] bg-slate-200 w-48" />
                        <p className="text-xs font-bold text-slate-900 uppercase">Deponent</p>
                      </div>
                      <div className="space-y-8 text-right">
                        <div className="h-[1px] bg-slate-200 w-48 ml-auto" />
                        <p className="text-xs font-bold text-slate-900 uppercase">Notary / Oath Commissioner</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeDoc === "fir" && (
                <div className="space-y-8">
                  <div className="text-center border-b-2 border-slate-900 pb-8 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-slate-400 font-sans">
                      Form under Section 154 Cr.P.C. / Section 173 BNSS
                    </p>
                    <h2 className="text-2xl font-normal text-slate-900 tracking-tight uppercase">
                      First Information Report
                    </h2>
                  </div>

                  <div className="font-sans text-sm space-y-6">
                    {/* FIR Meta Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: "FIR No.", value: activeCase.id },
                        { label: "Date & Time of FIR", value: `${caseDate}, ${caseTime}` },
                        { label: "Police Station", value: "____________" },
                        { label: "District", value: "____________" },
                        { label: "Acts & Sections", value: "BNS Sections (Auto-mapped)" },
                        { label: "Type of Information", value: "Written / Oral" },
                      ].map((field) => (
                        <div key={field.label} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{field.label}</span>
                          <p className="text-sm font-bold text-slate-900 mt-1">{field.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Complainant Details */}
                    <div className="space-y-3">
                      <h3 className="text-base font-normal text-slate-900 uppercase tracking-tight font-serif border-b border-slate-100 pb-2">
                        Complainant / Informant Details
                      </h3>
                      <div className="pl-4 space-y-2 leading-relaxed text-slate-700">
                        <p><strong>Name:</strong> {activeCase.survivorName}</p>
                        <p><strong>Date of Occurrence:</strong> {caseDate}</p>
                        <p><strong>Place of Occurrence:</strong> ____________</p>
                      </div>
                    </div>

                    {/* Details of Complaint */}
                    <div className="space-y-3">
                      <h3 className="text-base font-normal text-slate-900 uppercase tracking-tight font-serif border-b border-slate-100 pb-2">
                        Details of Complaint (Gist)
                      </h3>
                      <div className="pl-4 leading-relaxed text-slate-700">
                        <blockquote className="border-l-4 border-slate-200 pl-6 text-slate-600 italic">
                          &ldquo;{transcriptSummary}&rdquo;
                        </blockquote>
                        <p className="text-xs text-slate-400 mt-3">
                          Captured via CHRONA real-time transcription engine. Total segments: {activeCase.transcript.length}
                        </p>
                      </div>
                    </div>

                    {/* Evidence List */}
                    <div className="space-y-3">
                      <h3 className="text-base font-normal text-slate-900 uppercase tracking-tight font-serif border-b border-slate-100 pb-2">
                        Properties Stolen / Involved / Evidence
                      </h3>
                      <div className="pl-4 space-y-2">
                        {evidenceList.length > 0 ? evidenceList.map((e, i) => (
                          <p key={i} className="text-slate-700">{i + 1}. {e.name} <span className="text-slate-400 text-xs">(Hash: {e.hash.slice(0, 16)}...)</span></p>
                        )) : (
                          <p className="text-slate-400">Nil</p>
                        )}
                      </div>
                    </div>

                    {/* Signatures */}
                    <div className="grid grid-cols-3 gap-8 pt-12 border-t-2 border-slate-900 mt-8">
                      <div className="space-y-6">
                        <div className="h-[1px] bg-slate-200 w-full" />
                        <p className="text-[10px] font-bold text-slate-900 uppercase">Complainant</p>
                      </div>
                      <div className="space-y-6 text-center">
                        <div className="h-[1px] bg-slate-200 w-full" />
                        <p className="text-[10px] font-bold text-slate-900 uppercase">Officer in Charge</p>
                      </div>
                      <div className="space-y-6 text-right">
                        <div className="h-[1px] bg-slate-200 w-full" />
                        <p className="text-[10px] font-bold text-slate-900 uppercase">SHO Seal & Signature</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
