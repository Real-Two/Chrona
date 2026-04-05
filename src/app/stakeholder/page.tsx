"use client";

import React, { useState } from "react";
import { UnifiedTimeline } from "@/components/timeline/UnifiedTimeline";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function StakeholderPortal() {
  const [question, setQuestion] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setIsChecking(true);
    // Simulate semantic similarity check against previous questions/answers
    setTimeout(() => {
      setIsChecking(false);
      const isRetraumatising = question.toLowerCase().includes("what were you wearing") || question.toLowerCase().includes("outfit");
      
      if (isRetraumatising) {
        toast.error("Semantic Conflict Detected", {
          description: "This question has already been addressed or rephrases a previously answered query. See existing Case Fact #43.",
          duration: 6000,
        });
      } else {
        toast.success("Question submitted securely to the lawyer's queue.", {
          description: "The victim's counsel will review this request.",
        });
        setQuestion("");
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      <header className="w-full bg-slate-900 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-slate-700 border border-slate-600 flex items-center justify-center text-white font-bold">
              C
            </div>
            <span className="font-semibold text-white tracking-tight text-lg">Chrona</span>
          </div>
          <div className="flex items-center gap-3">
             <Badge variant="outline" className="border-emerald-500/50 text-emerald-400 bg-emerald-500/10 text-[10px]">
               Active Session: Investigating Officer (IO)
             </Badge>
             <span className="text-slate-400 text-xs pl-2 border-l border-slate-600">Access expires in 71h 45m</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl w-full mx-auto p-4 md:p-8 flex flex-col gap-10">
        
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Case #CH-8821X</h1>
          <p className="text-slate-500 max-w-3xl text-sm">
            You are viewing a redacted, read-only version of the reconstructed timeline. Raw testimonies and clinical notes are hidden per consent logs.
          </p>
        </div>

        {/* Read-Only Timeline */}
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm opacity-90 pointer-events-none filter grayscale-[30%]">
          <div className="mb-4 pb-4 border-b border-slate-100 flex items-center gap-2">
            <svg className="w-4 h-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span className="text-xs font-semibold uppercase text-slate-500">Read-Only View</span>
          </div>
          <UnifiedTimeline />
        </div>

        {/* Semantic Similarity Question Block */}
        <Card className="border-indigo-100 shadow-md">
          <CardHeader className="bg-indigo-50/50 rounded-t-xl border-b border-indigo-50 pb-4">
            <CardTitle className="text-lg text-indigo-900 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              Submit New Question
            </CardTitle>
            <CardDescription className="text-indigo-700/70 text-xs">
              Every question is scanned via AI against prior case facts. If your question is semantically identical to a previously answered question, it will be rejected to prevent retraumatization.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Textarea 
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="E.g., Try asking 'what were you wearing?' to trigger the semantic similarity guardrail..." 
                className="min-h-[100px]"
              />
              <div className="flex justify-end gap-2 items-center">
                {isChecking && <span className="text-xs text-slate-500 animate-pulse">Running semantic scan...</span>}
                <Button type="submit" disabled={isChecking || !question.trim()} className="bg-indigo-600 hover:bg-indigo-700">
                  {isChecking ? "Scanning..." : "Submit Question"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

      </main>
    </div>
  );
}
