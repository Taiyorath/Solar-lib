"use client";

import { Resource } from "@/types";
import { ExternalLink, X, ShieldCheck, Star, GitFork, Tag, Code2, Globe, Clock, Share2 } from "lucide-react";

interface ResourcePreviewProps {
  resource: Resource | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (resource: Resource) => void;
  onViewConnections: (resource: Resource) => void;
}

export function ResourcePreview({
  resource,
  isOpen,
  onClose,
  onEdit,
  onViewConnections,
}: ResourcePreviewProps) {
  if (!isOpen || !resource) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-8 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      {/* Floating Browser Frame */}
      <div className="relative w-full max-w-4xl max-h-[94vh] sm:max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#0D1114] border-t sm:border border-white/15 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1 bg-white/25 rounded-full mx-auto my-2" />

        {/* Browser Top Window Bar */}
        <div className="flex items-center justify-between px-4 py-2.5 sm:py-3 bg-[#13191E] border-b border-white/10 select-none">
          {/* Traffic lights */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={onClose}
              className="w-3 h-3 rounded-full bg-[#EF4444] hover:opacity-80 transition-opacity"
              title="Close Preview"
            />
            <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
            <div className="w-3 h-3 rounded-full bg-[#10B981]" />
          </div>

          {/* Browser Omnibar / URL */}
          <div className="flex-1 max-w-xs sm:max-w-lg mx-2 sm:mx-4 flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#070809] border border-white/10 text-[11px] sm:text-xs font-mono-tech text-[#CBD5E1]">
            <ShieldCheck className="w-3 h-3 text-emerald-400 flex-shrink-0" />
            <span className="truncate">{resource.url}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1 rounded-md hover:bg-white/10 text-[#7F8988] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Browser Body / Preview Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-5 sm:space-y-6">
          {/* Hero Thumbnail banner */}
          {resource.thumbnail ? (
            <div className="relative w-full h-44 sm:h-80 rounded-xl overflow-hidden border border-white/10 group shadow-2xl">
              <img
                src={resource.thumbnail}
                alt={resource.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1114] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 right-3 sm:right-4 flex items-end justify-between">
                <div>
                  <span className="px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-mono-tech tracking-wider uppercase bg-black/75 border border-white/15 text-[#38BDF8] backdrop-blur-md">
                    {resource.category.toUpperCase()} · {resource.type.toUpperCase()}
                  </span>
                  <h1 className="text-xl sm:text-3xl font-extrabold text-[#F1F3F2] mt-1 drop-shadow-md">
                    {resource.title}
                  </h1>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-8 rounded-xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono-tech tracking-wider uppercase bg-white/10 text-[#38BDF8]">
                {resource.category.toUpperCase()} · {resource.type.toUpperCase()}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F1F3F2] mt-2">
                {resource.title}
              </h1>
            </div>
          )}

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="md:col-span-2 space-y-4">
              <div>
                <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#7F8988] mb-1.5">
                  About Resource
                </h3>
                <p className="text-sm text-[#CBD5E1] leading-relaxed">
                  {resource.description || "No extended description provided for this resource."}
                </p>
              </div>

              {/* Technologies */}
              {resource.technologies && resource.technologies.length > 0 && (
                <div>
                  <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#7F8988] mb-2 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>Technology Stack</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {resource.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 rounded-md text-xs font-mono-tech bg-white/5 border border-white/10 text-[#F1F3F2]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {resource.tags && resource.tags.length > 0 && (
                <div>
                  <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#7F8988] mb-2 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#A78BFA]" />
                    <span>Catalog Tags</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {resource.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded text-xs font-mono-tech bg-white/[0.04] text-[#A3ADA9] border border-white/5"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar info */}
            <div className="space-y-4 p-4 rounded-xl bg-white/[0.03] border border-white/10 h-fit text-xs font-mono-tech">
              <div>
                <span className="text-[#7F8988] block text-[10px]">SAVED DATE</span>
                <span className="text-[#F1F3F2]">
                  {new Date(resource.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>

              {resource.type === "github" && (
                <>
                  {resource.owner && (
                    <div>
                      <span className="text-[#7F8988] block text-[10px]">OWNER / REPOSITORY</span>
                      <span className="text-[#A78BFA] flex items-center gap-1.5 mt-0.5">
                        <GitFork className="w-3.5 h-3.5" />
                        {resource.owner}
                      </span>
                    </div>
                  )}
                  {typeof resource.stars === "number" && (
                    <div>
                      <span className="text-[#7F8988] block text-[10px]">STARS</span>
                      <span className="text-[#F59E0B] flex items-center gap-1.5 mt-0.5 font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {resource.stars.toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}

              {resource.author && (
                <div>
                  <span className="text-[#7F8988] block text-[10px]">AUTHOR</span>
                  <span className="text-[#F1F3F2]">{resource.author}</span>
                </div>
              )}

              {resource.readingTime && (
                <div>
                  <span className="text-[#7F8988] block text-[10px]">ESTIMATED TIME</span>
                  <span className="text-[#F1F3F2] flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
                    {resource.readingTime}
                  </span>
                </div>
              )}

              <div>
                <span className="text-[#7F8988] block text-[10px]">DATA INTEGRITY</span>
                <span className="text-emerald-400 text-[10px]">● Verified in local universe</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 bg-[#10151A] border-t border-white/10">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onViewConnections(resource);
                onClose();
              }}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono-tech text-[#CBD5E1] border border-white/10 transition-colors"
            >
              VIEW CONNECTIONS IN 3D
            </button>
            <button
              onClick={() => onEdit(resource)}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono-tech text-[#CBD5E1] border border-white/10 transition-colors"
            >
              EDIT METADATA
            </button>
          </div>

          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#070809] text-xs font-mono-tech font-bold transition-all shadow-[0_0_20px_-3px_rgba(56,189,248,0.5)] active:scale-95"
          >
            <span>
              {resource.type === "github" ? "OPEN REPOSITORY" : "OPEN REAL WEBSITE"}
            </span>
            <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
          </a>
        </div>
      </div>
    </div>
  );
}
