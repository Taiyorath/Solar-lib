"use client";

import { Sparkles, Plus, Database } from "lucide-react";

interface EmptyStateProps {
  onAddResource: () => void;
  onLoadSeedData: () => void;
}

export function EmptyState({ onAddResource, onLoadSeedData }: EmptyStateProps) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4 pointer-events-none select-none">
      <div className="max-w-md w-full p-8 rounded-2xl glass-panel-glow border border-white/15 text-center shadow-2xl pointer-events-auto animate-in zoom-in-95 duration-300">
        <div className="w-12 h-12 rounded-full bg-[#38BDF8]/10 border border-[#38BDF8]/30 flex items-center justify-center mx-auto mb-4 text-[#38BDF8]">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>

        <h2 className="text-xl font-bold tracking-[0.2em] font-mono-tech text-[#F1F3F2]">
          YOUR LIBRARY IS EMPTY
        </h2>

        <p className="text-xs text-[#7F8988] mt-2 mb-6 leading-relaxed">
          Begin building your knowledge universe. Every saved resource becomes a living node connected across categories and technologies.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onAddResource}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#070809] font-mono-tech text-xs font-bold transition-all shadow-[0_0_20px_-3px_rgba(56,189,248,0.5)] active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>ADD YOUR FIRST RESOURCE</span>
          </button>

          <button
            onClick={onLoadSeedData}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#CBD5E1] hover:text-[#F1F3F2] font-mono-tech text-xs transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-[#A78BFA]" />
            <span>LOAD SEED ARCHIVE</span>
          </button>
        </div>
      </div>
    </div>
  );
}
