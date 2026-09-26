"use client";

import { useState, useEffect } from "react";
import { Resource, ResourceType, Category, Technology } from "@/types";
import { X, Sparkles, Plus, Check, Link, Globe, Box, Code2, Tag, Layers, Image as ImageIcon } from "lucide-react";

interface AddResourceProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (resource: Omit<Resource, "id" | "createdAt">, isEditId?: string) => void;
  categories: Category[];
  technologies: Technology[];
  editResource?: Resource | null;
}

const RESOURCE_TYPES: { id: ResourceType; label: string }[] = [
  { id: "website", label: "Website" },
  { id: "github", label: "GitHub" },
  { id: "documentation", label: "Documentation" },
  { id: "tool", label: "Tool" },
  { id: "article", label: "Article" },
  { id: "video", label: "Video" },
  { id: "image", label: "Design / Gallery" },
  { id: "component", label: "Component" },
];

export function AddResource({
  isOpen,
  onClose,
  onSave,
  categories,
  technologies,
  editResource,
}: AddResourceProps) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ResourceType>("website");
  const [category, setCategory] = useState(categories[0]?.id || "3d-web");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);
  const [stars, setStars] = useState<number | undefined>();
  const [owner, setOwner] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [smartDetected, setSmartDetected] = useState(false);

  // Initialize form if editing
  useEffect(() => {
    if (editResource) {
      setUrl(editResource.url);
      setTitle(editResource.title);
      setType(editResource.type);
      setCategory(editResource.category);
      setDescription(editResource.description || "");
      setThumbnail(editResource.thumbnail || "");
      setTagsInput(editResource.tags ? editResource.tags.join(", ") : "");
      setSelectedTechs(editResource.technologies || []);
      setStars(editResource.stars);
      setOwner(editResource.owner || "");
    } else {
      // Defaults for new
      setUrl("");
      setTitle("");
      setType("website");
      setCategory(categories[0]?.id || "3d-web");
      setDescription("");
      setThumbnail("");
      setTagsInput("");
      setSelectedTechs([]);
      setStars(undefined);
      setOwner("");
      setSmartDetected(false);
    }
  }, [editResource, isOpen, categories]);

  // Smart URL parser / AI-like auto-detection heuristic
  const handleUrlChange = (value: string) => {
    setUrl(value);

    if (!value) return;

    // Detect GitHub repo
    const ghMatch = value.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (ghMatch) {
      const ghOwner = ghMatch[1];
      const ghRepo = ghMatch[2].replace(/\/$/, "");
      setType("github");
      setCategory("github");
      setOwner(ghOwner);
      if (!title) {
        setTitle(`${ghOwner}/${ghRepo}`);
      }
      if (!description) {
        setDescription(`Open-source repository for ${ghRepo}`);
      }
      if (!thumbnail) {
        setThumbnail(`https://images.unsplash.com/photo-1618401471353-b98aedd04e11?q=80&w=800&auto=format&fit=crop`);
      }
      setSmartDetected(true);
      return;
    }

    // Detect documentation / reference
    if (value.includes("docs.") || value.includes("/docs") || value.includes("documentation")) {
      setType("documentation");
      setCategory("resources");
      setSmartDetected(true);
    } else if (value.includes("youtube.com") || value.includes("youtu.be") || value.includes("vimeo.com")) {
      setType("video");
      setCategory("inspiration");
      setSmartDetected(true);
    } else if (value.includes("figma.com") || value.includes("dribbble.com") || value.includes("behance.net") || value.includes("awwwards.com")) {
      setType("image");
      setCategory("design");
      setSmartDetected(true);
    }

    // Attempt to extract title from domain if empty
    try {
      const parsed = new URL(value.startsWith("http") ? value : `https://${value}`);
      if (!title) {
        const domainName = parsed.hostname.replace("www.", "").split(".")[0];
        setTitle(domainName.charAt(0).toUpperCase() + domainName.slice(1).toUpperCase());
      }
    } catch {
      // not a full url yet
    }
  };

  const toggleTech = (techName: string) => {
    if (selectedTechs.includes(techName)) {
      setSelectedTechs(selectedTechs.filter((t) => t !== techName));
    } else {
      setSelectedTechs([...selectedTechs, techName]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;

    setIsSubmitting(true);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    // Provide default fallback aesthetic thumbnail if empty
    const finalThumbnail =
      thumbnail.trim() ||
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=800&auto=format&fit=crop";

    setTimeout(() => {
      onSave(
        {
          title: title.trim(),
          url: url.trim(),
          type,
          category,
          description: description.trim(),
          thumbnail: finalThumbnail,
          tags,
          technologies: selectedTechs,
          stars: stars ? Number(stars) : undefined,
          owner: owner.trim() || undefined,
          favorite: editResource?.favorite || false,
          isNew: true, // triggers portal spawn animation
        },
        editResource?.id
      );
      setIsSubmitting(false);
      onClose();
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-t-3xl sm:rounded-2xl glass-panel-glow p-5 sm:p-8 pb-8 sm:pb-8 shadow-2xl border-t sm:border border-white/15 max-h-[92vh] overflow-y-auto animate-in slide-in-from-bottom sm:zoom-in-95 duration-200">
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1 bg-white/25 rounded-full mx-auto mb-3" />

        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-white/10 mb-5 sm:mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-ping" />
              <span className="text-[10px] font-mono-tech tracking-[0.25em] text-[#38BDF8] uppercase font-bold">
                {editResource ? "UPDATE RESOURCE" : "INGEST NEW RESOURCE"}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#F1F3F2] mt-1">
              {editResource ? `Edit: ${editResource.title}` : "Manifest Into 3D Knowledge Universe"}
            </h2>
            <p className="text-xs text-[#7F8988] mt-0.5">
              Saved nodes automatically connect to matching categories, technologies, and tags.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[#7F8988] hover:text-[#F1F3F2] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* URL with smart detection feedback */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] flex items-center gap-1.5">
                <Link className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Resource URL *</span>
              </label>
              {smartDetected && (
                <span className="text-[10px] font-mono-tech text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Auto-detected metadata
                </span>
              )}
            </div>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://github.com/... or https://domain.com"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#070809] border border-white/10 focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]/40 outline-none text-xs font-mono-tech text-[#F1F3F2] transition-colors"
            />
          </div>

          {/* Title & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5">
                Title / Label *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. AURELLE or mrdoob/three.js"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#070809] border border-white/10 focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]/40 outline-none text-xs font-sans text-[#F1F3F2] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5">
                Physical Node Representation
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ResourceType)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#070809] border border-white/10 focus:border-[#38BDF8] outline-none text-xs font-mono-tech text-[#F1F3F2] cursor-pointer"
              >
                {RESOURCE_TYPES.map((t) => (
                  <option key={t.id} value={t.id} className="bg-[#0D1114]">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Cluster */}
          <div>
            <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Category Cluster Target</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
              {categories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`px-3 py-2 rounded-lg text-[11px] font-mono-tech text-left flex items-center gap-2 border transition-all truncate ${
                    category === c.id
                      ? "bg-white/15 border-white text-white shadow-sm"
                      : "bg-[#070809] border-white/10 text-[#7F8988] hover:border-white/20 hover:text-[#CBD5E1]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: c.accentHex }}
                  />
                  <span className="truncate">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5">
              Research Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key technical takeaway, shaders used, architectural patterns..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#070809] border border-white/10 focus:border-[#38BDF8] focus:ring-1 focus:ring-[#38BDF8]/40 outline-none text-xs font-sans text-[#F1F3F2] transition-colors resize-none"
            />
          </div>

          {/* Technologies Chips Selection */}
          <div>
            <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Connect Technologies (Will form 3D links)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {technologies.map((t) => {
                const isSelected = selectedTechs.includes(t.name);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => toggleTech(t.name)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono-tech flex items-center gap-1.5 transition-all border ${
                      isSelected
                        ? "bg-emerald-500/25 border-emerald-400 text-white shadow-sm"
                        : "bg-[#070809] border-white/10 text-[#7F8988] hover:text-[#CBD5E1]"
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-sm"
                      style={{ backgroundColor: t.color }}
                    />
                    <span>{t.name}</span>
                    {isSelected && <Check className="w-3 h-3 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags & Thumbnail URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#A78BFA]" />
                <span>Tags (comma-separated)</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="webgl, shaders, luxury, interactive"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#070809] border border-white/10 focus:border-[#38BDF8] outline-none text-xs font-mono-tech text-[#F1F3F2]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono-tech uppercase tracking-wider text-[#A3ADA9] mb-1.5 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#EC4899]" />
                <span>Thumbnail Image URL</span>
              </label>
              <input
                type="text"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#070809] border border-white/10 focus:border-[#38BDF8] outline-none text-xs font-mono-tech text-[#F1F3F2]"
              />
            </div>
          </div>

          {/* Submit CTA */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-mono-tech text-[#7F8988] hover:text-[#F1F3F2] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#070809] text-xs font-mono-tech font-bold transition-all shadow-[0_0_25px_-3px_rgba(56,189,248,0.5)] active:scale-95 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{editResource ? "Save Updates" : "Spawn Node Into Universe"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
