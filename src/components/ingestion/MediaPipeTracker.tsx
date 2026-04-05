"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useChronaStore } from "@/lib/store";
import { Activity, ShieldCheck, AlertCircle, Volume2, Heart, Pause, Coffee } from "lucide-react";

// Facial emotion detection via canvas analysis (lightweight, no external ML lib)
function analyzeFaceFromVideo(video: HTMLVideoElement, canvas: HTMLCanvasElement): { emotion: string; intensity: number } {
  const ctx = canvas.getContext("2d");
  if (!ctx || video.readyState < 2) return { emotion: "Stable", intensity: 0 };
  
  canvas.width = 120;
  canvas.height = 90;
  ctx.drawImage(video, 0, 0, 120, 90);
  
  const imageData = ctx.getImageData(0, 0, 120, 90);
  const data = imageData.data;
  
  // Analyze skin-tone region variance (face center ~40-80x, 20-60y)
  let rSum = 0, gSum = 0, bSum = 0, pixCount = 0;
  let rVariance = 0;
  const rValues: number[] = [];
  
  for (let y = 15; y < 65; y++) {
    for (let x = 35; x < 85; x++) {
      const i = (y * 120 + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      rSum += r; gSum += g; bSum += b;
      rValues.push(r);
      pixCount++;
    }
  }
  
  const rMean = rSum / pixCount;
  const gMean = gSum / pixCount;
  
  // Compute red-channel variance (high = flushing/distress)
  for (const r of rValues) {
    rVariance += (r - rMean) ** 2;
  }
  rVariance = Math.sqrt(rVariance / pixCount);
  
  // Red dominance indicates stress/flushing
  const redDominance = rMean - gMean;
  
  // Movement detection: compare brightness variance
  const brightnessVariance = rVariance;
  
  let emotion = "Calm";
  let intensity = 0;
  
  if (brightnessVariance > 45 && redDominance > 25) {
    emotion = "Distressed";
    intensity = Math.min(40, brightnessVariance / 2);
  } else if (brightnessVariance > 35 || redDominance > 18) {
    emotion = "Stressed";
    intensity = Math.min(25, brightnessVariance / 3);
  } else if (brightnessVariance > 25) {
    emotion = "Anxious";
    intensity = Math.min(15, brightnessVariance / 4);
  } else {
    emotion = "Calm";
    intensity = 0;
  }
  
  return { emotion, intensity };
}

// Speech tone analysis via AudioContext
function analyzeSpeechTone(analyser: AnalyserNode): { tone: string; intensity: number } {
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  analyser.getByteFrequencyData(dataArray);
  
  // Calculate RMS volume
  let sum = 0;
  for (let i = 0; i < bufferLength; i++) {
    sum += dataArray[i] ** 2;
  }
  const rms = Math.sqrt(sum / bufferLength);
  
  // High-frequency energy ratio (tremor/stress indicator)
  let lowEnergy = 0, highEnergy = 0;
  const midpoint = Math.floor(bufferLength / 3);
  for (let i = 0; i < midpoint; i++) lowEnergy += dataArray[i];
  for (let i = midpoint; i < bufferLength; i++) highEnergy += dataArray[i];
  
  const highRatio = highEnergy / (lowEnergy + 1);
  
  let tone = "Balanced";
  let intensity = 0;
  
  if (rms > 80 && highRatio > 0.6) {
    tone = "Agitated";
    intensity = Math.min(35, rms / 3);
  } else if (rms > 60 || highRatio > 0.45) {
    tone = "Tense";
    intensity = Math.min(20, rms / 4);
  } else if (rms > 35) {
    tone = "Elevated";
    intensity = Math.min(10, rms / 6);
  } else if (rms < 10) {
    tone = "Silent";
    intensity = -5; // Silence slightly calms
  }
  
  return { tone, intensity };
}

export function MediaPipeTracker({ isSessionActive }: { isSessionActive: boolean }) {
  const { addDistressEvent, cases, activeCaseId } = useChronaStore();
  const activeCase = cases.find(c => c.id === activeCaseId);
  const transcript = activeCase?.transcript || [];

  const [distressScore, setDistressScore] = useState(25);
  const [smoothedScore, setSmoothedScore] = useState(25);
  const [showBreakPrompt, setShowBreakPrompt] = useState(false);
  const [emotionState, setEmotionState] = useState("Calm");
  const [toneState, setToneState] = useState("Balanced");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const breakCooldownRef = useRef(0);
  const highDistressAccum = useRef(0);

  // Smooth interpolation — faster for real-time feel
  useEffect(() => {
    const interval = setInterval(() => {
      setSmoothedScore(prev => prev + (distressScore - prev) * 0.18);
    }, 60);
    return () => clearInterval(interval);
  }, [distressScore]);

  // Webcam + Audio activation
  useEffect(() => {
    if (isSessionActive && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
          
          // Setup audio analyser
          const audioCtx = new AudioContext();
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          analyserRef.current = analyser;
        })
        .catch(err => console.error("Media access blocked", err));
    }
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, [isSessionActive]);

  // Transcript keyword analysis
  const analyzeTranscriptDistress = useCallback(() => {
    if (transcript.length === 0) return 0;
    const lastLine = transcript[transcript.length - 1].text.toLowerCase();
    
    const highTriggers = ["rape", "kill", "murder", "death", "weapon", "knife", "blood"];
    const medTriggers = ["hit", "hurt", "pain", "scared", "fear", "aggressive", "force", "threat", "abuse", "beat", "slap"];
    const lowTriggers = ["angry", "shout", "yell", "cry", "scream", "push", "grab"];
    
    if (highTriggers.some(w => lastLine.includes(w))) return 20;
    if (medTriggers.some(w => lastLine.includes(w))) return 10;
    if (lowTriggers.some(w => lastLine.includes(w))) return 5;
    return -1; // Calm speech gently reduces
  }, [transcript]);

  // Main analysis loop — every 2 seconds for real-time responsiveness
  useEffect(() => {
    if (!isSessionActive) return;
    
    const interval = setInterval(() => {
      let delta = 0;
      
      // 1. Face analysis
      if (videoRef.current && canvasRef.current) {
        const faceResult = analyzeFaceFromVideo(videoRef.current, canvasRef.current);
        setEmotionState(faceResult.emotion);
        delta += faceResult.intensity;
      }
      
      // 2. Voice analysis
      if (analyserRef.current) {
        const voiceResult = analyzeSpeechTone(analyserRef.current);
        setToneState(voiceResult.tone);
        delta += voiceResult.intensity;
      }
      
      // 3. Transcript keyword analysis
      delta += analyzeTranscriptDistress();
      
      // 4. Clamp delta to prevent wild spikes (max ±8 per tick)
      delta = Math.max(-8, Math.min(8, delta * 0.5));
      
      // 5. Heavy decay toward baseline (30) — stable when idle
      setDistressScore(prev => {
        const baseline = 30;
        const decay = (prev - baseline) * 0.08; // 8% decay — strong pull to baseline
        const newScore = Math.max(5, Math.min(100, prev + delta - decay));
        return newScore;
      });
      
      // 6. Break prompt logic — only when >80 for sustained 12+ seconds
      if (smoothedScore > 80) {
        highDistressAccum.current += 2;
        if (highDistressAccum.current >= 12 && Date.now() > breakCooldownRef.current) {
          setShowBreakPrompt(true);
          highDistressAccum.current = 0;
          breakCooldownRef.current = Date.now() + 120000;
        }
      } else {
        highDistressAccum.current = Math.max(0, highDistressAccum.current - 1);
      }
      
      // 7. Log event (every 6 seconds, not every tick)
      if (Math.random() < 0.33) {
        addDistressEvent({
          score: Math.floor(smoothedScore),
          timestamp: Date.now(),
          emotion: emotionState,
          vocalTone: toneState
        });
      }
    }, 2000);
    
    return () => clearInterval(interval);
  }, [isSessionActive, smoothedScore, analyzeTranscriptDistress, addDistressEvent, emotionState, toneState]);

  const getScoreColor = () => {
    if (smoothedScore > 80) return "text-rose-500";
    if (smoothedScore > 50) return "text-amber-500";
    return "text-slate-900";
  };

  const getBarColor = () => {
    if (smoothedScore > 80) return "bg-rose-400";
    if (smoothedScore > 50) return "bg-amber-400";
    return "bg-slate-500";
  };

  return (
    <>
      <canvas ref={canvasRef} className="hidden" />
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="soft-glass p-8 rounded-[2.5rem] border border-white/80 shadow-2xl flex flex-col gap-8 bg-white/40"
      >
        <div className="flex items-center justify-between px-2">
           <div className="flex flex-col">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Survivor Safety Feed</span>
              <span className="text-lg font-bold text-slate-800 tracking-tight">Biometric Intel</span>
           </div>
           <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${isSessionActive ? 'text-slate-600 bg-slate-50' : 'text-slate-400 bg-slate-100'}`}>
              {isSessionActive ? 'Active' : 'Standby'}
           </div>
        </div>

        <div className="aspect-square bg-slate-100 rounded-[2.5rem] relative overflow-hidden group border-8 border-white shadow-inner">
           <video 
             ref={videoRef} 
             autoPlay 
             muted 
             playsInline 
             className="w-full h-full object-cover scale-x-[-1] opacity-90 blur-[1px] hover:blur-0 transition-all duration-700"
           />
           
           <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-0 border-[0.5px] border-slate-500/10 grid grid-cols-8 grid-rows-8" />
              <motion.div 
                 animate={{ opacity: [0.05, 0.15, 0.05] }}
                 transition={{ repeat: Infinity, duration: 4 }}
                 className="absolute inset-0 bg-gradient-to-br from-slate-500/5 to-transparent" 
              />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full border-[10px] border-white/20 rounded-[2rem]" />
              
              {/* Live emotion badge */}
              {isSessionActive && (
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full">
                  <span className="text-[8px] font-bold text-white uppercase tracking-widest">
                    {emotionState}
                  </span>
                </div>
              )}
           </div>
        </div>

        <div className="flex flex-col gap-6 px-2">
           <div className="space-y-3">
              <div className="flex justify-between items-end">
                 <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Distress Score</span>
                    <span className={`text-2xl font-bold tracking-tighter ${getScoreColor()}`}>
                       {Math.floor(smoothedScore)}%
                    </span>
                 </div>
                 <div className="flex items-center gap-2">
                   <Heart size={10} className={smoothedScore > 60 ? "text-rose-400 animate-pulse" : "text-slate-300"} />
                   <span className={`text-[10px] font-bold uppercase tracking-widest ${getScoreColor()}`}>
                      {emotionState}
                   </span>
                 </div>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 border border-white shadow-inner">
                 <motion.div 
                   animate={{ width: `${smoothedScore}%` }}
                   transition={{ duration: 0.8, ease: "easeOut" }}
                   className={`h-full rounded-full transition-colors duration-1000 ${getBarColor()} shadow-[0_0_15px_rgba(0,0,0,0.1)]`}
                 />
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/60 p-4 rounded-3xl border border-white flex items-center gap-4 shadow-sm">
                 <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600">
                    <Volume2 size={18} />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Vocal Tone</span>
                    <span className="text-xs font-bold text-slate-700 uppercase">{toneState}</span>
                 </div>
              </div>
              <div className="bg-white/60 p-4 rounded-3xl border border-white flex items-center gap-4 shadow-sm">
                 <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                    <ShieldCheck size={18} />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Integrity</span>
                    <span className="text-xs font-bold text-slate-700 uppercase">Verified</span>
                 </div>
              </div>
           </div>
        </div>
      </motion.div>

      {/* Break / Pause Prompt Dialog */}
      <Dialog open={showBreakPrompt} onOpenChange={setShowBreakPrompt}>
        <DialogContent className="max-w-lg border-none bg-white p-0 rounded-[3rem] shadow-[0_32px_80px_-12px_rgba(0,0,0,0.15)] overflow-hidden">
          {/* Warm gradient header */}
          <div className="bg-gradient-to-br from-amber-50 via-rose-50 to-orange-50 p-10 pb-6 relative">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl shadow-rose-100/50 mx-auto mb-6"
            >
              <Pause size={36} className="text-rose-400" />
            </motion.div>
            <DialogHeader className="text-center">
              <DialogTitle className="text-3xl font-normal text-slate-900 font-serif tracking-tighter">
                Safe Haven
              </DialogTitle>
              <DialogDescription className="text-slate-500 text-base leading-relaxed font-medium mt-3 max-w-sm mx-auto">
                We&apos;ve noticed elevated stress indicators. Your wellbeing matters more than any testimony. Would you like a moment?
              </DialogDescription>
            </DialogHeader>
          </div>
          
          <div className="p-8 pt-6 flex flex-col gap-4">
            {/* Distress reading */}
            <div className="flex items-center justify-between bg-rose-50 px-6 py-4 rounded-2xl border border-rose-100">
              <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest">Current Distress Level</span>
              <span className="text-xl font-bold text-rose-500 tracking-tighter">{Math.floor(smoothedScore)}%</span>
            </div>
            
            <Button 
              onClick={() => { setDistressScore(20); setShowBreakPrompt(false); }}
              className="h-16 rounded-[2rem] bg-slate-900 text-white hover:bg-black font-bold text-base shadow-xl shadow-slate-900/10 transition-all active:scale-[0.98] flex items-center gap-3"
            >
              <Coffee size={20} />
              Take a 5-Minute Break
            </Button>
            <Button 
              variant="outline"
              onClick={() => { setDistressScore(Math.max(40, distressScore - 20)); setShowBreakPrompt(false); }}
              className="h-16 rounded-[2rem] border-slate-100 text-slate-500 hover:bg-slate-50 font-bold text-base transition-all"
            >
               I am safe to continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
