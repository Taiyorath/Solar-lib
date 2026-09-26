"use client";

import { useState } from "react";
import { Plus, SlidersHorizontal, RotateCcw, Volume2, VolumeX, Search, X, Layers, ShieldCheck, Lock } from "lucide-react";
import { SearchBar } from "./SearchBar";
import { GraphModeSwitcher } from "./GraphModeSwitcher";
import { GraphMode, Category } from "@/types";

interface GraphToolbarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  resultCount?: number;
  totalCount: number;
  mode: GraphMode;
  onModeChange: (m: GraphMode) => void;
  isFilterOpen: boolean;
  onToggleFilters: () => void;
  onOpenAddResource: () => void;
  onResetView: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  is2DMode: boolean;
  categories: Category[];
  selectedCategoryId: string | null;
  onSelectCategory: (categoryId: string) => void;
  hasActiveFilters: boolean;
  hasSelectedNode: boolean;
  isAdmin?: boolean;
  onToggleAdmin?: () => void;
  isDbConnected?: boolean;
}

export function GraphToolbar({
  searchQuery,
  onSearchChange,
  resultCount,
  totalCount,
  mode,
  onModeChange,
  isFilterOpen,
  onToggleFilters,
  onOpenAddResource,
  onResetView,
  soundEnabled,
  onToggleSound,
  onToggleReducedMotion,
  is2DMode,
  categories,
  selectedCategoryId,
  onSelectCategory,
  hasActiveFilters,
  hasSelectedNode,
  isAdmin = false,
  onToggleAdmin,
  isDbConnected = false,
}: GraphToolbarProps) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <>
      {/* Top Header Navigation */}
      <header className="absolute top-0 left-0 right-0 z-20 pointer-events-none p-3 sm:p-6 select-none">
        <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
          {/* Left: Brand */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0D1114]/85 border border-white/10 backdrop-blur-md shadow-lg">
              <div className="relative flex items-center justify-center">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#38BDF8] animate-ping absolute" />
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#38BDF8]" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[11px] sm:text-xs font-mono-tech tracking-[0.2em] text-[#F1F3F2] font-bold">
                  ARCHIVE
                </span>
                <span className="hidden md:inline text-[9px] font-mono-tech text-[#7F8988]">
                  v2.4
                </span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-mono-tech ${
                    isDbConnected
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}
                  title={isDbConnected ? "Firebase Realtime Database Connected" : "Local Mode"}
                >
                  <span className={`w-1 h-1 rounded-full ${isDbConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                  <span>{isDbConnected ? "RTDB" : "LOCAL"}</span>
                </span>
              </div>
            </div>

            {/* 2D Accessible Mode switch */}
            <button
              onClick={onToggleReducedMotion}
              className={`px-2 py-1.5 rounded-lg border text-[9px] sm:text-[10px] font-mono-tech transition-all flex items-center gap-1 backdrop-blur-md ${
                is2DMode
                  ? "bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]"
                  : "bg-[#0D1114]/85 border-white/10 text-[#7F8988] hover:text-[#F1F3F2]"
              }`}
              title="Toggle 2D Accessible Explorer"
            >
              <span>{is2DMode ? "3D" : "2D"}</span>
            </button>
          </div>

          {/* Center: Desktop Search Bar */}
          <div className="hidden sm:block flex-1 max-w-sm lg:max-w-md mx-2 pointer-events-auto">
            <SearchBar
              query={searchQuery}
              onChange={onSearchChange}
              resultCount={resultCount}
              totalCount={totalCount}
            />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
            {/* Mobile Search Toggle */}
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className={`sm:hidden p-2 rounded-lg border transition-all ${
                mobileSearchOpen || searchQuery
                  ? "bg-[#38BDF8]/20 border-[#38BDF8] text-[#38BDF8]"
                  : "bg-[#0D1114]/85 border-white/10 text-[#A3ADA9]"
              }`}
              title="Toggle Search"
            >
              {mobileSearchOpen ? <X className="w-3.5 h-3.5" /> : <Search className="w-3.5 h-3.5" />}
            </button>

            {/* Desktop Mode Switcher */}
            {!is2DMode && (
              <div className="hidden sm:block">
                <GraphModeSwitcher mode={mode} onChange={onModeChange} />
              </div>
            )}

            {/* Filter Toggle */}
            <button
              onClick={onToggleFilters}
              className={`relative flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg border text-[11px] font-mono-tech transition-all backdrop-blur-md ${
                isFilterOpen || hasActiveFilters
                  ? "bg-[#38BDF8]/20 border-[#38BDF8] text-[#F1F3F2]"
                  : "bg-[#0D1114]/85 border-white/10 text-[#A3ADA9] hover:bg-white/5 hover:text-[#F1F3F2]"
              }`}
              title="Open Filters"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Filters</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] absolute -top-0.5 -right-0.5 animate-pulse" />
              )}
            </button>

            {/* Admin Key / Mode Toggle */}
            <button
              onClick={onToggleAdmin}
              className={`flex items-center gap-1 px-2 py-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border text-[10px] font-mono-tech transition-all backdrop-blur-md ${
                isAdmin
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
                  : "bg-[#0D1114]/85 border-white/10 text-[#7F8988] hover:text-[#F1F3F2] hover:bg-white/5"
              }`}
              title={isAdmin ? "Admin Access Active (Click to Lock)" : "Visitor View (Click to Authenticate Admin)"}
            >
              {isAdmin ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden md:inline">ADMIN</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-[#7F8988]" />
                  <span className="hidden md:inline">VISITOR</span>
                </>
              )}
            </button>

            {/* Add Resource Button */}
            <button
              onClick={onOpenAddResource}
              className={`flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-lg font-medium text-[11px] font-mono-tech tracking-wider transition-all active:scale-95 ${
                isAdmin
                  ? "bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#070809] shadow-[0_0_15px_-2px_rgba(56,189,248,0.5)]"
                  : "bg-[#0D1114]/85 hover:bg-white/10 text-[#CBD5E1] border border-white/10"
              }`}
              title={isAdmin ? "Add New Resource" : "Admin Key Required to Add"}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden xs:inline">Add</span>
            </button>

            {/* Reset View */}
            {!is2DMode && (
              <button
                onClick={onResetView}
                className="hidden sm:block p-1.5 sm:p-2 rounded-lg bg-[#0D1114]/85 hover:bg-white/10 text-[#7F8988] hover:text-[#F1F3F2] border border-white/10 backdrop-blur-md transition-colors"
                title="Reset Camera Framing"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Sound Toggle */}
            <button
              onClick={onToggleSound}
              className="p-1.5 sm:p-2 rounded-lg bg-[#0D1114]/85 hover:bg-white/10 text-[#7F8988] hover:text-[#F1F3F2] border border-white/10 backdrop-blur-md transition-colors"
              title={soundEnabled ? "Mute Ambience" : "Enable Ambience"}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#38BDF8]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Full-Width Search Input (Slides down when toggled) */}
        {mobileSearchOpen && (
          <div className="sm:hidden mt-2 pointer-events-auto animate-in slide-in-from-top-2 duration-200">
            <SearchBar
              query={searchQuery}
              onChange={onSearchChange}
              resultCount={resultCount}
              totalCount={totalCount}
            />
          </div>
        )}
      </header>

      {/* Mobile Bottom HUD Bar: Mode Switcher & Category Quick Nav */}
      <nav className={`sm:hidden absolute bottom-3 left-3 right-3 z-20 pointer-events-auto flex flex-col gap-2 select-none transition-all duration-300 ${
        hasSelectedNode ? "opacity-0 pointer-events-none translate-y-6" : "opacity-100 translate-y-0"
      }`}>
        {/* Horizontal Category Quick-Jump Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-1 rounded-xl bg-[#0D1114]/90 border border-white/10 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-1 pl-1 pr-1 text-[8px] font-mono-tech text-[#7F8988] flex-shrink-0 uppercase">
            <Layers className="w-3 h-3 text-[#38BDF8]" />
            <span>Clusters:</span>
          </div>
          {categories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`flex-shrink-0 px-2.5 py-1 rounded-lg text-[9px] font-mono-tech whitespace-nowrap transition-all border flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-white/20 border-white text-white font-bold"
                    : "bg-white/5 border-white/5 text-[#A3ADA9] hover:bg-white/10"
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: cat.accentHex }}
                />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Bottom row: Mode Switcher & Reset Button */}
        <div className="flex items-center justify-between gap-2">
          {!is2DMode && (
            <div className="flex-1">
              <GraphModeSwitcher mode={mode} onChange={onModeChange} />
            </div>
          )}

          {!is2DMode && (
            <button
              onClick={onResetView}
              className="p-2 rounded-lg bg-[#0D1114]/90 border border-white/10 backdrop-blur-md text-[#7F8988] hover:text-[#F1F3F2] active:scale-95 transition-all shadow-lg"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </nav>
    </>
  );
}
