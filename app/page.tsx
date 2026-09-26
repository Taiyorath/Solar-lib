"use client";

import dynamic from "next/dynamic";
import { LenisProvider } from "@/components/LenisProvider";

// Dynamically import KnowledgeGraph with SSR disabled to guarantee clean WebGL and Web Audio context initialization
const KnowledgeGraph = dynamic(
  () => import("@/components/KnowledgeGraph").then((mod) => mod.KnowledgeGraph),
  {
    ssr: false,
    loading: () => (
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-[#070809] text-[#F1F3F2] font-mono-tech select-none">
        <div className="relative flex items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-full border border-[#38BDF8]/20 border-t-[#38BDF8] animate-spin" />
          <div className="w-10 h-10 rounded-full border border-[#A78BFA]/20 border-b-[#A78BFA] animate-spin absolute" />
          <div className="w-3 h-3 rounded-full bg-[#38BDF8] animate-pulse absolute" />
        </div>
        <div className="text-xs uppercase tracking-[0.28em] text-[#38BDF8] font-bold">
          INITIALIZING 3D KNOWLEDGE UNIVERSE
        </div>
        <div className="text-[10px] tracking-widest text-[#7F8988] mt-2">
          COMPUTING SPATIAL CLUSTERS & RELATIONSHIP MATRICES...
        </div>
      </div>
    ),
  }
);

export default function Home() {
  return (
    <LenisProvider>
      <KnowledgeGraph />
    </LenisProvider>
  );
}
