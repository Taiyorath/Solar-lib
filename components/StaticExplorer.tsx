"use client";

import { Resource, Category, Technology, FilterState } from "@/types";
import { ExternalLink, Eye, Star, GitFork, Code2, Tag, ArrowRight } from "lucide-react";

interface StaticExplorerProps {
  resources: Resource[];
  categories: Category[];
  technologies: Technology[];
  filters: FilterState;
  onSelectResource: (res: Resource) => void;
  onOpenPreview: (res: Resource) => void;
  onToggleFavorite: (id: string) => void;
}

export function StaticExplorer({
  resources,
  categories,
  technologies,
  filters,
  onSelectResource,
  onOpenPreview,
  onToggleFavorite,
}: StaticExplorerProps) {
  // Group resources by category
  const grouped = categories.map((cat) => ({
    category: cat,
    items: resources.filter((r) => r.category === cat.id),
  })).filter((group) => group.items.length > 0);

  return (
    <div
      data-lenis-prevent
      className="w-full h-full overflow-y-scroll overscroll-contain px-4 sm:px-8 pt-24 pb-28 max-w-7xl mx-auto space-y-10 select-auto touch-pan-y pointer-events-auto"
    >
      <div className="border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
          <span className="text-[10px] font-mono-tech tracking-[0.25em] text-[#38BDF8] uppercase font-bold">
            2D SCHEMATIC MODE
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F1F3F2] tracking-tight mt-1">
          Structured Knowledge Archive
        </h1>
        <p className="text-xs text-[#7F8988] mt-1">
          High-density accessible explorer with active relational links and metadata inspection.
        </p>
      </div>

      {grouped.map(({ category, items }) => (
        <section key={category.id} className="space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: category.accentHex }}
              />
              <h2 className="text-sm font-mono-tech tracking-wider uppercase font-semibold text-[#F1F3F2]">
                {category.code} · {category.label}
              </h2>
            </div>
            <span className="text-[10px] font-mono-tech text-[#7F8988]">
              {items.length} RESOURCES
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((res) => (
              <div
                key={res.id}
                className="rounded-xl glass-panel p-4 flex flex-col justify-between hover:border-[#38BDF8]/40 transition-all duration-200 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span
                      className="px-2 py-0.5 rounded text-[9px] font-mono-tech uppercase"
                      style={{
                        backgroundColor: `${category.accentHex}15`,
                        color: category.accentHex,
                        border: `1px solid ${category.accentHex}30`,
                      }}
                    >
                      {res.type}
                    </span>
                    <button
                      onClick={() => onToggleFavorite(res.id)}
                      className={`p-1 rounded transition-colors ${
                        res.favorite ? "text-[#F59E0B]" : "text-[#7F8988] hover:text-[#F1F3F2]"
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${res.favorite ? "fill-[#F59E0B]" : ""}`} />
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-[#F1F3F2] group-hover:text-[#38BDF8] transition-colors">
                    {res.title}
                  </h3>

                  {res.description && (
                    <p className="text-xs text-[#CBD5E1] mt-1.5 line-clamp-2 leading-relaxed">
                      {res.description}
                    </p>
                  )}

                  {res.technologies && res.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {res.technologies.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[9px] font-mono-tech bg-white/5 border border-white/10 text-[#A3ADA9]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onOpenPreview(res)}
                      className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] font-mono-tech text-[#CBD5E1] transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3 text-[#38BDF8]" />
                      <span>Preview</span>
                    </button>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded hover:bg-white/10 text-[#7F8988] hover:text-[#38BDF8] transition-colors"
                      title="Open external link"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <button
                    onClick={() => onSelectResource(res)}
                    className="text-[10px] font-mono-tech text-[#7F8988] group-hover:text-[#38BDF8] flex items-center gap-1"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
