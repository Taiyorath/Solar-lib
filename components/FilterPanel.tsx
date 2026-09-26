"use client";

import { Category, Technology, ResourceType, FilterState } from "@/types";
import { Filter, X, Star, Layers, Code, Box, Sparkles } from "lucide-react";

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  technologies: Technology[];
  filters: FilterState;
  onUpdateFilters: (updates: Partial<FilterState>) => void;
  onResetFilters: () => void;
}

const RESOURCE_TYPES: { id: ResourceType; label: string; icon: string }[] = [
  { id: "website", label: "Website", icon: "🌐" },
  { id: "github", label: "GitHub", icon: "📦" },
  { id: "documentation", label: "Docs", icon: "📑" },
  { id: "tool", label: "Tool", icon: "⚙️" },
  { id: "article", label: "Article", icon: "📰" },
  { id: "video", label: "Video", icon: "🎬" },
  { id: "image", label: "Design", icon: "🎨" },
  { id: "component", label: "Component", icon: "🧩" },
];

export function FilterPanel({
  isOpen,
  onClose,
  categories,
  technologies,
  filters,
  onUpdateFilters,
  onResetFilters,
}: FilterPanelProps) {
  if (!isOpen) return null;

  const hasActiveFilters =
    Boolean(filters.selectedCategory) ||
    Boolean(filters.selectedType) ||
    Boolean(filters.selectedTechnology) ||
    filters.favoritesOnly;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        onClick={onClose}
        className="sm:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-sm pointer-events-auto"
      />

      <div className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:top-16 sm:bottom-auto sm:right-8 sm:left-auto z-40 w-full sm:w-96 rounded-t-3xl sm:rounded-xl glass-panel p-5 sm:p-4 pb-8 sm:pb-4 shadow-2xl border-t sm:border border-white/10 animate-in fade-in slide-in-from-bottom sm:slide-in-from-top-2 duration-200 pointer-events-auto max-h-[85vh] flex flex-col">
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1 bg-white/25 rounded-full mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3.5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#F1F3F2] font-semibold">
              Visual Graph Filters
            </span>
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={onResetFilters}
                className="text-[10px] font-mono-tech text-[#7F8988] hover:text-[#F1F3F2] transition-colors underline"
              >
                Reset All
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 text-[#7F8988] hover:text-[#F1F3F2] rounded-md hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {/* Quick Toggles: Favorites */}
        <div>
          <button
            onClick={() => onUpdateFilters({ favoritesOnly: !filters.favoritesOnly })}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-mono-tech transition-all ${
              filters.favoritesOnly
                ? "bg-[#F59E0B]/15 border-[#F59E0B]/50 text-[#F59E0B]"
                : "bg-white/5 border-white/5 text-[#A3ADA9] hover:bg-white/10"
            }`}
          >
            <div className="flex items-center gap-2">
              <Star className={`w-3.5 h-3.5 ${filters.favoritesOnly ? "fill-[#F59E0B]" : ""}`} />
              <span>STARRED FAVORITES ONLY</span>
            </div>
            <span className="text-[10px] opacity-75">{filters.favoritesOnly ? "Active" : "Off"}</span>
          </button>
        </div>

        {/* Resource Types */}
        <div>
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#7F8988] mb-2 flex items-center gap-1.5">
            <Box className="w-3 h-3 text-[#A78BFA]" />
            <span>Resource Physical Type</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RESOURCE_TYPES.map((t) => {
              const isSelected = filters.selectedType === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => onUpdateFilters({ selectedType: isSelected ? null : t.id })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono-tech flex items-center gap-1.5 transition-all border ${
                    isSelected
                      ? "bg-[#38BDF8]/20 border-[#38BDF8] text-[#F1F3F2] shadow-sm"
                      : "bg-white/5 border-white/5 text-[#A3ADA9] hover:border-white/15 hover:text-[#F1F3F2]"
                  }`}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#7F8988] mb-2 flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-[#38BDF8]" />
            <span>Category Clusters</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {categories.map((cat) => {
              const isSelected = filters.selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => onUpdateFilters({ selectedCategory: isSelected ? null : cat.id })}
                  className={`px-2.5 py-1.5 rounded-md text-[10px] font-mono-tech text-left flex items-center gap-2 transition-all border truncate ${
                    isSelected
                      ? "bg-white/10 border-white text-white shadow-sm"
                      : "bg-white/5 border-white/5 text-[#A3ADA9] hover:bg-white/10 hover:text-[#F1F3F2]"
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: cat.accentHex }}
                  />
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Technologies */}
        <div>
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#7F8988] mb-2 flex items-center gap-1.5">
            <Code className="w-3 h-3 text-[#34D399]" />
            <span>Technology Nodes</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {technologies.map((tech) => {
              const isSelected = filters.selectedTechnology === tech.name;
              return (
                <button
                  key={tech.id}
                  onClick={() => onUpdateFilters({ selectedTechnology: isSelected ? null : tech.name })}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono-tech flex items-center gap-1.5 transition-all border ${
                    isSelected
                      ? "bg-emerald-500/25 border-emerald-400 text-white shadow-sm"
                      : "bg-white/5 border-white/5 text-[#A3ADA9] hover:border-white/15 hover:text-[#F1F3F2]"
                  }`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-sm"
                    style={{ backgroundColor: tech.color }}
                  />
                  <span>{tech.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
