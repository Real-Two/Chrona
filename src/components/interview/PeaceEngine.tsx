"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

type Gap = {
  id: string;
  type: "temporal" | "spatial" | "person" | "inconsistency";
  description: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
  clinicalAnnotation?: string;
};

export function PeaceEngine({ isSessionActive }: { isSessionActive: boolean }) {
  const [gaps, setGaps] = useState<Gap[]>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSessionActive) {
      interval = setInterval(() => {
        if (Math.random() > 0.7 && gaps.length < 3) {
          const mockGaps: Gap[] = [
            {
              id: Math.random().toString(),
              type: "temporal",
              severity: "medium",
              description: "Event mentioned: 'Before he took my phone' - Exact time frame missing.",
              suggestion: "Would it be okay to talk about what happened just before your phone was taken?"
            },
            {
              id: Math.random().toString(),
              type: "person",
              severity: "high",
              description: "Unidentified person: 'His friend was standing by the door.'",
              suggestion: "You mentioned a friend by the door. If you feel comfortable, can you describe them or how you knew them?"
            },
            {
              id: Math.random().toString(),
              type: "inconsistency",
              severity: "low",
              description: "Narrative order changed compared to previous statement.",
              suggestion: "Continue listening. Do not press on order yet.",
              clinicalAnnotation: "Inconsistency in sequential order of events is consistent with the neuroscience of trauma encoding (Brewin, 2014). This does not indicate fabrication."
            }
          ];
          setGaps(prev => [mockGaps[Math.floor(Math.random() * mockGaps.length)], ...prev]);
        }
      }, 8000);
    }
    return () => clearInterval(interval);
  }, [isSessionActive, gaps]);

  const removeGap = (id: string) => setGaps(prev => prev.filter(g => g.id !== id));

  return (
    <Card className="border-slate-200 bg-white/50 backdrop-blur-sm shadow-sm flex flex-col h-[500px]">
      <CardHeader className="pb-3 border-b border-slate-100">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-800">
              <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded text-[10px]">AI</span>
              PEACE Protocol Guide
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Real-time gap detection & trauma-informed prompt suggestions.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] font-normal border-slate-300">ENGAGE Phase</Badge>
        </div>
      </CardHeader>
      <ScrollArea className="flex-1">
        <CardContent className="p-4 flex flex-col gap-4">
          {gaps.length === 0 ? (
            <div className="text-center p-6 text-sm text-slate-400 italic">
              Monitoring narrative for gaps or gentle follow-up opportunities...
            </div>
          ) : (
            gaps.map(gap => (
              <div key={gap.id} className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <Badge variant="secondary" className={`text-[10px] uppercase ${gap.severity === 'high' ? 'bg-red-50 text-red-600' : gap.severity === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                    {gap.type} gap
                  </Badge>
                  <Button variant="ghost" size="sm" className="h-4 w-4 p-0 text-slate-400 hover:text-red-500" onClick={() => removeGap(gap.id)}>
                    &times;
                  </Button>
                </div>
                
                <p className="text-xs font-medium text-slate-800 line-clamp-2">{gap.description}</p>
                
                {gap.clinicalAnnotation && (
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded p-2 mt-1">
                    <p className="text-[10px] text-indigo-800 leading-relaxed font-medium flex items-start gap-1.5">
                      <svg className="w-3 h-3 mt-0.5 opacity-70" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
                      {gap.clinicalAnnotation}
                    </p>
                  </div>
                )}

                <Separator className="my-1 bg-slate-100" />
                
                <div className="bg-slate-50 p-2 rounded text-xs text-slate-700 italic border border-slate-100 relative pl-6">
                  <span className="absolute left-2 top-2 text-slate-400 font-serif text-lg leading-none">&quot;</span>
                  {gap.suggestion}
                </div>

                <Button variant="outline" size="sm" className="w-full text-xs h-7 mt-1" onClick={() => removeGap(gap.id)}>
                  Mark as Addressed
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
