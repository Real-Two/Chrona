"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Gavel, Eye, EyeOff, ArrowRight, Lock, Mail, User, Scale,
} from "lucide-react";

interface InkDrop {
  id: number;
  x: number;
  y: number;
}

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [barCouncilId, setBarCouncilId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [inkDrops, setInkDrops] = useState<InkDrop[]>([]);
  const router = useRouter();

  useEffect(() => { setMounted(true); }, []);

  // Ink cursor effect — throttled to every 80ms
  const lastInk = React.useRef(0);
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const now = Date.now();
    if (now - lastInk.current < 80) return;
    lastInk.current = now;
    const id = now;
    setInkDrops(prev => [...prev.slice(-12), { id, x: e.clientX, y: e.clientY }]);
    setTimeout(() => setInkDrops(prev => prev.filter(d => d.id !== id)), 1000);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => { setIsLoading(false); router.push("/lawyer"); }, 1400);
  };

  if (!mounted) return null;

  return (
    <div
      className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center font-sans cursor-none"
      onMouseMove={handleMouseMove}
    >
      {/* Ink drops beneath cursor */}
      {inkDrops.map(drop => (
        <motion.div
          key={drop.id}
          initial={{ scale: 0, opacity: 0.5 }}
          animate={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="fixed pointer-events-none z-[9999]"
          style={{ left: drop.x - 10, top: drop.y - 10, width: 20, height: 20 }}
        >
          <div className="w-full h-full rounded-full bg-slate-900/30" />
        </motion.div>
      ))}

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(#0f172a 1px, transparent 1px),
                            linear-gradient(90deg, #0f172a 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
        }}
      />

      <div className="relative z-10 w-full max-w-[1000px] mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center min-h-screen py-16">
        
        {/* Left — Branding */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col gap-10"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-slate-900/20">
              <Gavel size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-normal tracking-tighter text-slate-900 uppercase font-serif leading-none">
                CHRONA
              </h1>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mt-0.5">
                Magistrate Intelligence Suite
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="text-5xl lg:text-6xl font-normal text-slate-900 tracking-tighter leading-[1.05] font-serif">
              Justice,
              <br />
              <span className="text-slate-300">Reconstructed.</span>
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm font-medium">
              Trauma-informed evidence intelligence for Indian courts.
              Blockchain-verified, BNS/BNSS compliant.
            </p>
          </div>

          <div className="flex items-center gap-6 pt-4">
            {["AES-256", "BNS 2023", "Polygon"].map((tag) => (
              <span
                key={tag}
                className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300 bg-slate-50 px-4 py-2 rounded-full border border-slate-100"
              >
                {tag}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Right — Auth Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <div className="bg-white border-2 border-slate-100 rounded-[2.5rem] p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.06)] relative">
              {/* Mode Toggle */}
              <div className="flex bg-slate-50 rounded-2xl p-1.5 mb-10 border border-slate-100">
                {(["login", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`flex-1 py-3.5 rounded-[0.875rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                      mode === m
                        ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                        : "text-slate-300 hover:text-slate-500"
                    }`}
                  >
                    {m === "login" ? "Sign In" : "Register"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {mode === "signup" && (
                  <>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Advocate Priya Sharma"
                          className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 text-sm text-slate-800 placeholder:text-slate-300 outline-none focus:border-slate-900 focus:bg-white transition-all font-semibold"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1">
                        Bar Council ID
                      </label>
                      <div className="relative">
                        <Scale size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                          type="text"
                          value={barCouncilId}
                          onChange={(e) => setBarCouncilId(e.target.value)}
                          placeholder="BCI/DEL/2024/XXXXX"
                          className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 text-sm text-slate-800 placeholder:text-slate-300 outline-none focus:border-slate-900 focus:bg-white transition-all font-semibold"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="advocate@chambers.in"
                      className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-5 text-sm text-slate-800 placeholder:text-slate-300 outline-none focus:border-slate-900 focus:bg-white transition-all font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 pl-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full h-14 bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-14 text-sm text-slate-800 placeholder:text-slate-300 outline-none focus:border-slate-900 focus:bg-white transition-all font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={isLoading}
                  whileTap={{ scale: 0.98 }}
                  className="w-full h-14 mt-3 bg-slate-900 rounded-2xl text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-xl shadow-slate-900/15 hover:bg-black transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      {mode === "login" ? "Access Suite" : "Create Account"}
                      <ArrowRight size={14} />
                    </>
                  )}
                </motion.button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                <p className="text-[10px] text-slate-300 font-medium">
                  {mode === "login" ? "New to CHRONA? " : "Already have an account? "}
                  <button
                    onClick={() => setMode(mode === "login" ? "signup" : "login")}
                    className="text-slate-900 font-black uppercase tracking-wider hover:underline underline-offset-4"
                  >
                    {mode === "login" ? "Register" : "Sign In"}
                  </button>
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-10 py-4 text-center">
        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-200">
          Indian Evidence Act · BNS 2023 · End-to-End Encrypted
        </p>
      </div>
    </div>
  );
}
