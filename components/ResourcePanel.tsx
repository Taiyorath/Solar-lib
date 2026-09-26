"use client";

import { GraphNode, Resource, Category } from "@/types";
import { ExternalLink, Eye, Star, X, Tag, Code2, Calendar, GitFork, Trash2, Edit3, ArrowRight } from "lucide-react";

interface ResourcePanelProps {
  node: GraphNode | null;
  allNodes: GraphNode[];
  onClose: () => void;
  onOpenPreview: (resource: Resource) => void;
  onSelectRelated: (targetNodeId: string) => void;
  onToggleFavorite: (resourceId: string) => void;
  onDeleteResource: (resourceId: string) => void;
  onEditResource: (resource: Resource) => void;
  isAdmin?: boolean;
}

export function ResourcePanel({
  node,
  allNodes,
  onClose,
  onOpenPreview,
  onSelectRelated,
  onToggleFavorite,
  onDeleteResource,
  onEditResource,
  isAdmin = false,
}: ResourcePanelProps) {
  if (!node) return null;

  // If node is a Resource
  if (node.type === "resource" && node.resource) {
    const res = node.resource;
    const formattedDate = new Date(res.createdAt).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).toUpperCase();

    // Find related nodes
    const relatedResources = (res.relatedIds || [])
      .map((id) => allNodes.find((n) => n.id === id))
      .filter(Boolean) as GraphNode[];

    return (
      <aside className="fixed sm:absolute bottom-0 sm:bottom-6 left-0 sm:left-auto right-0 sm:right-8 z-40 sm:z-30 w-full sm:w-96 rounded-t-3xl sm:rounded-2xl glass-panel-glow p-5 sm:p-5 pb-8 sm:pb-5 text-[#F1F3F2] shadow-2xl border-t sm:border border-[#38BDF8]/20 animate-in fade-in slide-in-from-bottom duration-300 pointer-events-auto max-h-[84vh] overflow-y-auto">
        {/* Mobile bottom-sheet grab bar */}
        <div className="sm:hidden w-10 h-1 bg-white/25 rounded-full mx-auto mb-3" />

        {/* Top Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span
                className="px-2 py-0.5 rounded text-[9px] font-mono-tech tracking-widest uppercase font-semibold"
                style={{ backgroundColor: `${node.color}25`, color: node.color, border: `1px solid ${node.color}40` }}
              >
                {res.category.toUpperCase()} / {res.type.toUpperCase()}
              </span>
              {res.readingTime && (
                <span className="text-[10px] font-mono-tech text-[#7F8988]">
                  {res.readingTime}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold tracking-tight text-[#F1F3F2] truncate">
              {res.title}
            </h2>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onToggleFavorite(res.id)}
              className={`p-1.5 rounded-lg border transition-colors ${
                res.favorite
                  ? "bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B]"
                  : "bg-white/5 border-white/10 text-[#7F8988] hover:text-white"
              }`}
              title="Toggle Favorite"
            >
              <Star className={`w-3.5 h-3.5 ${res.favorite ? "fill-[#F59E0B]" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#7F8988] hover:text-[#F1F3F2] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="py-3.5 space-y-3.5 text-xs text-[#A3ADA9]">
          {res.description && (
            <p className="leading-relaxed line-clamp-3 text-[#CBD5E1]">
              {res.description}
            </p>
          )}

          {/* Technologies Chips */}
          {res.technologies && res.technologies.length > 0 && (
            <div>
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#7F8988] mb-1.5 flex items-center gap-1.5">
                <Code2 className="w-3 h-3 text-[#38BDF8]" />
                <span>Technologies</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {res.technologies.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded text-[10px] font-mono-tech bg-white/5 border border-white/10 text-[#F1F3F2]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {res.tags && res.tags.length > 0 && (
            <div>
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#7F8988] mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3 h-3 text-[#A78BFA]" />
                <span>Tags</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {res.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 rounded text-[9px] font-mono-tech bg-white/[0.03] text-[#7F8988]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* GitHub Metadata if available */}
          {res.type === "github" && (
            <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 flex items-center justify-between text-[11px] font-mono-tech">
              <div className="flex items-center gap-1.5 text-[#A78BFA]">
                <GitFork className="w-3.5 h-3.5" />
                <span>{res.owner || "repo"}</span>
              </div>
              {typeof res.stars === "number" && (
                <div className="flex items-center gap-1 text-[#F59E0B]">
                  <Star className="w-3 h-3 fill-current" />
                  <span>{res.stars.toLocaleString()} stars</span>
                </div>
              )}
            </div>
          )}

          {/* Saved Date */}
          <div className="flex items-center gap-1.5 text-[10px] font-mono-tech text-[#7F8988] pt-1">
            <Calendar className="w-3 h-3" />
            <span>SAVED {formattedDate}</span>
          </div>
        </div>

        {/* Primary CTA Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
          <button
            onClick={() => onOpenPreview(res)}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-[#F1F3F2] font-mono-tech text-[11px] font-medium border border-white/15 transition-all shadow-sm active:scale-95"
          >
            <Eye className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>PREVIEW</span>
          </button>
          <a
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#070809] font-mono-tech text-[11px] font-bold transition-all shadow-[0_0_15px_-2px_rgba(56,189,248,0.4)] active:scale-95"
          >
            <span>OPEN SITE</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Knowledge Connections / Related Resources */}
        {relatedResources.length > 0 && (
          <div className="mt-3 pt-3 border-t border-white/10">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#7F8988] mb-2 flex items-center justify-between">
              <span>RELATED KNOWLEDGE</span>
              <span className="text-[9px] opacity-75">{relatedResources.length} NODES</span>
            </div>
            <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
              {relatedResources.map((rel) => (
                <button
                  key={rel.id}
                  onClick={() => onSelectRelated(rel.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-white/[0.03] hover:bg-white/10 border border-white/5 hover:border-[#38BDF8]/40 text-left transition-all text-[11px] group"
                >
                  <span className="truncate text-[#CBD5E1] group-hover:text-[#F1F3F2]">
                    {rel.label}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#7F8988] group-hover:text-[#38BDF8] transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer actions (Protected for Admin) */}
        {isAdmin && (
          <div className="flex items-center justify-end gap-2 mt-3 pt-2 text-[10px] font-mono-tech text-[#7F8988]">
            <button
              onClick={() => onEditResource(res)}
              className="hover:text-[#F1F3F2] flex items-center gap-1 transition-colors"
            >
              <Edit3 className="w-3 h-3" />
              <span>EDIT</span>
            </button>
            <span>·</span>
            <button
              onClick={() => onDeleteResource(res.id)}
              className="hover:text-red-400 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>DELETE</span>
            </button>
          </div>
        )}
      </aside>
    );
  }

  // If node is a Category
  if (node.type === "category" && node.categoryData) {
    const cat = node.categoryData;
    const catResources = allNodes.filter(
      (n) => n.type === "resource" && n.resource?.category === cat.id
    );

    return (
      <aside className="fixed sm:absolute bottom-0 sm:bottom-6 left-0 sm:left-auto right-0 sm:right-8 z-40 sm:z-30 w-full sm:w-96 rounded-t-3xl sm:rounded-2xl glass-panel-glow p-5 pb-8 sm:pb-5 text-[#F1F3F2] shadow-2xl border-t sm:border border-white/10 animate-in fade-in slide-in-from-bottom duration-300 pointer-events-auto max-h-[84vh] overflow-y-auto">
        {/* Mobile bottom-sheet grab bar */}
        <div className="sm:hidden w-10 h-1 bg-white/25 rounded-full mx-auto mb-3" />

        <div className="flex items-start justify-between pb-3 border-b border-white/10 gap-2">
          <div className="flex-1 min-w-0">
            <span
              className="inline-block px-2 py-0.5 rounded text-[9px] font-mono-tech tracking-widest uppercase font-semibold"
              style={{ backgroundColor: `${cat.accentHex}20`, color: cat.accentHex }}
            >
              {cat.code}
            </span>
            <h2 className="text-lg font-bold tracking-tight text-[#F1F3F2] mt-1 truncate">
              {cat.label}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#7F8988] hover:text-[#F1F3F2] transition-colors flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="py-3 text-xs text-[#A3ADA9] leading-relaxed">
          {cat.description}
        </p>

        <div className="pt-2 border-t border-white/10">
          <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#7F8988] mb-2 flex items-center justify-between">
            <span>CLUSTER RESOURCES</span>
            <span className="text-[9px] opacity-75">{catResources.length} ITEMS</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {catResources.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectRelated(item.id)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/10 border border-white/5 hover:border-white/20 text-left transition-all text-xs group"
              >
                <div>
                  <div className="text-[#F1F3F2] font-medium group-hover:text-[#38BDF8]">
                    {item.label}
                  </div>
                  <div className="text-[9px] font-mono-tech text-[#7F8988]">
                    {item.sublabel}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#7F8988] group-hover:text-[#38BDF8] group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  // If node is a Technology
  if (node.type === "technology" && node.techData) {
    const tech = node.techData;
    const connectedRes = allNodes.filter(
      (n) => n.type === "resource" && n.resource?.technologies?.some((t) => t.toLowerCase() === tech.name.toLowerCase())
    );

    return (
      <aside className="fixed sm:absolute bottom-0 sm:bottom-6 left-0 sm:left-auto right-0 sm:right-8 z-40 sm:z-30 w-full sm:w-96 rounded-t-3xl sm:rounded-2xl glass-panel-glow p-5 pb-8 sm:pb-5 text-[#F1F3F2] shadow-2xl border-t sm:border border-white/10 animate-in fade-in slide-in-from-bottom duration-300 pointer-events-auto max-h-[84vh] overflow-y-auto">
        {/* Mobile bottom-sheet grab bar */}
        <div className="sm:hidden w-10 h-1 bg-white/25 rounded-full mx-auto mb-3" />

        <div className="flex items-start justify-between pb-3 border-b border-white/10 gap-2">
          <div>
            <span className="px-2 py-0.5 rounded text-[9px] font-mono-tech tracking-widest uppercase font-semibold bg-emerald-500/20 text-emerald-400">
              {tech.category} · TECHNOLOGY
            </span>
            <h2 className="text-lg font-bold tracking-tight text-[#F1F3F2] mt-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tech.color }} />
              {tech.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#7F8988] hover:text-[#F1F3F2] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="py-3 text-xs text-[#A3ADA9] leading-relaxed">
          {tech.description}
        </p>

        <div className="pt-2 border-t border-white/10">
          <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#7F8988] mb-2 flex items-center justify-between">
            <span>CONNECTED IN LIBRARY</span>
            <span className="text-[9px] opacity-75">{connectedRes.length} NODES</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {connectedRes.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelectRelated(item.id)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/10 border border-white/5 hover:border-white/20 text-left transition-all text-xs group"
              >
                <div>
                  <div className="text-[#F1F3F2] font-medium group-hover:text-emerald-400">
                    {item.label}
                  </div>
                  <div className="text-[9px] font-mono-tech text-[#7F8988]">
                    {item.sublabel}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#7F8988] group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </aside>
    );
  }

  return null;
}
