"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";

export function ConfidenceBadge({ score, sources, conflicts = 0 }: { score: number, sources: number, conflicts?: number }) {
  let color = "bg-green-50 text-green-700 border-green-200";
  let label = "High Confidence";

  if (conflicts > 0) {
    color = "bg-red-50 text-red-700 border-red-200 animate-pulse";
    label = "Conflict Detected";
  } else if (score < 60 || sources === 1) {
    color = "bg-amber-50 text-amber-700 border-amber-200";
    label = "Uncorroborated";
  }

  return (
    <div className="flex flex-col gap-1 items-end">
      <Badge variant="outline" className={`text-[10px] font-semibold ${color}`}>
        {label} ({score}/100)
      </Badge>
      <span className="text-[9px] text-slate-400 font-medium">
        Sources: {sources} {conflicts > 0 && <span className="text-red-500 font-bold ml-1">• {conflicts} Conflicts</span>}
      </span>
    </div>
  );
}
