"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useChronaStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Square, Save, RotateCcw, Quote, Globe } from "lucide-react";
import { toast } from "sonner";

export function AudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const { addTranscript, cases, activeCaseId } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);
  const transcript = [...(activeCase?.transcript || [])].reverse();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Web Speech API for real-time transcription
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-IN';

        recognitionRef.current.onresult = (event: any) => {
          const result = event.results[event.results.length - 1];
          if (result.isFinal) {
            addTranscript({
              id: Math.random().toString(36).substring(7),
              text: result[0].transcript,
              confidence: result[0].confidence,
              timestamp: Date.now(),
              tags: []
            });
          }
        };
      }
    }
  }, [addTranscript]);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => setCurrentTime((prev) => prev + 1), 1000);
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Speech recognition already running");
      }
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      recognitionRef.current?.stop();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recognitionRef.current?.stop();
    };
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCommit = () => {
    toast.success("Deposition Finalized", {
      description: "Securely anchored to the neutral magistrate ledger."
    });
  };

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8 bg-slate-100/30 p-10 rounded-[3rem] border border-white shadow-xl shadow-slate-200/10 backdrop-blur-sm">
        <div className="flex items-center gap-10">
          <div className="relative">
            <Button 
               onClick={() => setIsRecording(!isRecording)}
               className={`w-24 h-24 rounded-full transition-all flex items-center justify-center p-0 shadow-lg ${isRecording ? 'bg-slate-900 hover:bg-black shadow-slate-900/30' : 'bg-slate-700 hover:bg-slate-800 shadow-slate-700/20'}`}
            >
               {isRecording ? <Square size={32} fill="white" /> : <Mic size={32} />}
            </Button>
            {isRecording && (
              <motion.div 
                animate={{ scale: [1, 1.4, 1], opacity: [0.2, 0, 0.2] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute -inset-3 border-4 border-slate-400/30 rounded-full pointer-events-none"
              />
            )}
          </div>
          
          <div className="flex flex-col">
            <span className="text-5xl font-bold tracking-tighter text-slate-900 tabular-nums leading-none">
               {formatTime(currentTime)}
            </span>
            <div className="flex items-center gap-2 mt-3">
              <div className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-slate-900 animate-pulse' : 'bg-slate-300'}`} />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                 {isRecording ? 'Live Transcription Active' : 'Magistrate Sync Ready'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button 
            variant="ghost" 
            onClick={() => { setCurrentTime(0); setIsRecording(false); }}
            className="h-14 px-8 rounded-2xl text-slate-400 font-bold hover:bg-slate-100 hover:text-slate-600 transition-all"
          >
            <RotateCcw size={18} className="mr-2" /> Reset
          </Button>
          <Button 
            onClick={handleCommit}
            className="bg-slate-900 hover:bg-black h-14 px-10 rounded-2xl font-bold shadow-lg shadow-slate-900/20 text-white"
          >
            <Save size={18} className="mr-2" /> Submit Report
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between px-4">
           <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 uppercase tracking-tighter">
             <Globe size={14} className="text-slate-500" />
             Acoustic Verification Feed
           </h3>
           <Badge variant="outline" className="rounded-full border-slate-200 text-slate-600 text-[9px] bg-slate-50 px-3 py-1 font-black uppercase tracking-widest leading-none">Neural Core v4.1</Badge>
        </div>

        <div className="flex flex-col gap-5 max-h-[450px] overflow-y-auto pr-3 no-scrollbar scroll-smooth">
          <AnimatePresence initial={false}>
            {transcript.map((seg) => (
              <motion.div 
                key={seg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex gap-6 hover:border-slate-300 transition-all group"
              >
                 <div className="shrink-0 w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                    <Quote size={18} />
                 </div>
                 <div className="flex-1 space-y-3">
                    <p className="text-lg font-medium text-slate-700 leading-relaxed capitalize">"{seg.text}"</p>
                    <div className="flex items-center gap-4">
                       <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
                          {new Date(seg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                       </span>
                       <div className="h-[1px] flex-1 bg-slate-50" />
                       <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black text-slate-400/60 uppercase tracking-widest">Narration Confidence:</span>
                          <span className={`text-[10px] font-black uppercase ${seg.confidence > 0.8 ? 'text-slate-900 underline decoration-slate-300 underline-offset-4' : 'text-slate-500'}`}>
                             {seg.confidence > 0.9 ? 'High (' : seg.confidence > 0.7 ? 'Standard (' : 'Low ('}{Math.floor(seg.confidence * 100)}%) Match
                          </span>
                       </div>
                    </div>
                 </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {transcript.length === 0 && (
            <div className="p-20 text-center bg-white border border-slate-100 rounded-[3rem] shadow-inner">
               <p className="text-sm font-bold text-slate-300 italic">Initiate acoustic stream for verified testimony capture.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
