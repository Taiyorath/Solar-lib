"use client";

import { GraphMode } from "@/types";
import { Compass, Target, Map } from "lucide-react";

interface GraphModeSwitcherProps {
  mode: GraphMode;
  onChange: (mode: GraphMode) => void;
}

export function GraphModeSwitcher({ mode, onChange }: GraphModeSwitcherProps) {
  const modes: { id: GraphMode; label: string; icon: any; desc: string }[] = [
    { id: "explore", label: "EXPLORE", icon: Compass, desc: "Full 3D knowledge universe" },
    { id: "focus", label: "FOCUS", icon: Target, desc: "Direct relationships isolation" },
    { id: "map", label: "MAP", icon: Map, desc: "Structured top-down overview" },
  ];

  return (
    <div className="flex items-center p-1 rounded-lg bg-[#0D1114]/80 border border-white/10 backdrop-blur-md shadow-lg pointer-events-auto">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            title={m.desc}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono-tech transition-all duration-200 ${
              isActive
                ? "bg-white/10 text-[#F1F3F2] font-semibold border border-white/15 shadow-sm"
                : "text-[#7F8988] hover:text-[#A3ADA9] hover:bg-white/5 border border-transparent"
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#38BDF8]" : ""}`} />
            <span className="hidden sm:inline">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
