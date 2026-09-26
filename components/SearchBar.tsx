"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  query: string;
  onChange: (query: string) => void;
  resultCount?: number;
  totalCount?: number;
}

export function SearchBar({ query, onChange, resultCount, totalCount }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcut to focus search: '/' or 'Cmd+K'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "/" || (e.metaKey && e.key === "k")) && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "Escape" && document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isFiltered = query.trim().length > 0;

  return (
    <div className="relative w-full max-w-md pointer-events-auto">
      <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#0D1114]/80 hover:bg-[#0D1114] border border-white/10 focus-within:border-[#38BDF8]/60 focus-within:ring-1 focus-within:ring-[#38BDF8]/30 backdrop-blur-md transition-all duration-200 shadow-xl">
        <Search className="w-4 h-4 text-[#7F8988] flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search the library (title, tag, tech, category)..."
          className="w-full bg-transparent text-[13px] text-[#F1F3F2] placeholder-[#7F8988] outline-none font-sans"
        />

        {isFiltered && (
          <div className="flex items-center gap-2">
            {typeof resultCount === "number" && typeof totalCount === "number" && (
              <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-white/5 text-[#A3ADA9] border border-white/10 whitespace-nowrap">
                {resultCount} / {totalCount}
              </span>
            )}
            <button
              onClick={() => onChange("")}
              className="p-0.5 text-[#7F8988] hover:text-[#F1F3F2] rounded transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {!isFiltered && (
          <div className="hidden sm:flex items-center gap-1 text-[10px] font-mono-tech text-[#7F8988] px-1.5 py-0.5 rounded border border-white/10 bg-white/5 select-none">
            <span>/</span>
          </div>
        )}
      </div>
    </div>
  );
}
