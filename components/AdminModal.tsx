"use client";

import React, { useState } from "react";
import { Shield, ShieldAlert, KeyRound, X, CheckCircle2, Lock } from "lucide-react";

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (passcode: string) => boolean;
}

export function AdminModal({ isOpen, onClose, onUnlock }: AdminModalProps) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;

    const isValid = onUnlock(passcode.trim());
    if (isValid) {
      setSuccess(true);
      setError(false);
      setTimeout(() => {
        setSuccess(false);
        setPasscode("");
        onClose();
      }, 700);
    } else {
      setError(true);
      setSuccess(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl glass-panel-glow border border-white/10 bg-[#0D1114]/95 p-6 shadow-2xl text-[#F1F3F2]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#7F8988] hover:text-[#F1F3F2] hover:bg-white/5 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <div className="p-2.5 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/20 text-[#38BDF8]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#38BDF8]">
              AUTHENTICATION REQUIRED
            </div>
            <h2 className="text-base font-bold text-[#F1F3F2]">
              Admin Permission
            </h2>
          </div>
        </div>

        {/* Content */}
        <div className="mt-4 space-y-3 text-xs text-[#A3ADA9] leading-relaxed">
          <p>
            This 3D Resource Library is public for viewing and clicking. Adding or editing nodes requires the owner&apos;s master key.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="block text-[10px] font-mono-tech uppercase text-[#7F8988] mb-1.5">
                Master Passcode
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value);
                    if (error) setError(false);
                  }}
                  placeholder="Enter admin passcode (default: taiyorath)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/15 focus:border-[#38BDF8] focus:outline-none focus:ring-1 focus:ring-[#38BDF8] text-sm text-[#F1F3F2] placeholder-[#7F8988]/50 font-mono-tech transition-all"
                  autoFocus
                />
                <KeyRound className="w-4 h-4 text-[#7F8988] absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono-tech animate-in fade-in">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Invalid admin key. Access denied.</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono-tech animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Access Granted. Admin permission activated.</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-mono-tech text-[#7F8988] hover:text-[#F1F3F2] hover:bg-white/5 transition-colors"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#070809] font-mono-tech font-bold text-xs shadow-[0_0_15px_-2px_rgba(56,189,248,0.5)] transition-all active:scale-95"
              >
                UNLOCK ADMIN
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
