"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Resource, GraphNode, GraphMode, FilterState, Category, Technology } from "@/types";
import { INITIAL_RESOURCES } from "@/data/resources";
import { CATEGORIES } from "@/data/categories";
import { TECHNOLOGIES } from "@/data/technologies";
import { useGraph } from "@/hooks/useGraph";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { soundEngine } from "@/utils/audio";

import { GraphScene } from "./GraphScene";
import { GraphToolbar } from "./GraphToolbar";
import { FilterPanel } from "./FilterPanel";
import { ResourcePanel } from "./ResourcePanel";
import { ResourcePreview } from "./ResourcePreview";
import { AddResource } from "./AddResource";
import { EmptyState } from "./EmptyState";
import { StaticExplorer } from "./StaticExplorer";

export function KnowledgeGraph() {
  // State for library resources with local persistence
  const [resources, setResources] = useState<Resource[]>([]);
  const [categories] = useState<Category[]>(CATEGORIES);
  const [technologies] = useState<Technology[]>(TECHNOLOGIES);
  const [isLoaded, setIsLoaded] = useState(false);

  // Graph navigation state
  const [mode, setMode] = useState<GraphMode>("explore");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Modals & Panels
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editResource, setEditResource] = useState<Resource | null>(null);
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);

  // Audio ambience state
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Accessibility / 2D fallback
  const prefersReducedMotion = useReducedMotion();
  const [is2DMode, setIs2DMode] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: "",
    selectedCategory: null,
    selectedType: null,
    selectedTechnology: null,
    favoritesOnly: false,
  });

  // Load resources from localStorage or fall back to initial dataset
  useEffect(() => {
    try {
      const stored = localStorage.getItem("vkg_resources_archive");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setResources(parsed);
          setIsLoaded(true);
          return;
        }
      }
    } catch {
      // Fallback
    }
    setResources(INITIAL_RESOURCES);
    setIsLoaded(true);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("vkg_resources_archive", JSON.stringify(resources));
    } catch {}
  }, [resources, isLoaded]);

  // Synchronize reduced motion preference
  useEffect(() => {
    if (prefersReducedMotion) {
      setIs2DMode(true);
    }
  }, [prefersReducedMotion]);

  // Derive selection categories and tech IDs for graph filtering
  const selectedResource = useMemo(
    () => (selectedNodeId ? resources.find((r) => r.id === selectedNodeId) || null : null),
    [selectedNodeId, resources]
  );

  const selectedCategoryNode = useMemo(
    () => (selectedNodeId && selectedNodeId.startsWith("cat-") ? selectedNodeId.replace("cat-", "") : null),
    [selectedNodeId]
  );

  const selectedTechNode = useMemo(
    () => (selectedNodeId && selectedNodeId.startsWith("tech-") ? selectedNodeId : null),
    [selectedNodeId]
  );

  // Graph Spatial Layout & Relationships Calculation
  const {
    nodes,
    nodeMap,
    connections,
    highlightedNodeIds,
    highlightedConnectionIds,
    isDimmed,
  } = useGraph({
    resources,
    categories,
    technologies,
    mode,
    selectedResourceId: selectedResource?.id || null,
    selectedCategoryId: selectedCategoryNode,
    selectedTechId: selectedTechNode,
    filters,
  });

  const selectedNode = useMemo(
    () => (selectedNodeId ? nodeMap.get(selectedNodeId) || null : null),
    [selectedNodeId, nodeMap]
  );

  // Sound toggle handler
  const handleToggleSound = useCallback(() => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    soundEngine.setEnabled(nextState);
    showToast(nextState ? "Procedural Audio Synthesizer: ACTIVE" : "Audio Ambience: MUTED");
  }, [soundEnabled, showToast]);

  // Node selection handler
  const handleSelectNode = useCallback(
    (node: GraphNode | null) => {
      if (!node) {
        setSelectedNodeId(null);
        return;
      }
      setSelectedNodeId(node.id);
      soundEngine.playNodeSelect();

      // If clicked on category, switch to focus mode
      if (node.type === "category") {
        setMode("focus");
      }
    },
    []
  );

  // Open resource preview directly
  const handleOpenPreview = useCallback((node: GraphNode | Resource) => {
    if ("resource" in node && node.resource) {
      setPreviewResource(node.resource);
      soundEngine.playConnectionPing();
    } else if ("type" in node && "url" in node) {
      setPreviewResource(node as Resource);
      soundEngine.playConnectionPing();
    }
  }, []);

  // Filter handlers
  const handleUpdateFilters = useCallback((updates: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
    soundEngine.playConnectionPing();
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({
      searchQuery: "",
      selectedCategory: null,
      selectedType: null,
      selectedTechnology: null,
      favoritesOnly: false,
    });
  }, []);

  // Reset view to default camera position
  const handleResetView = useCallback(() => {
    setSelectedNodeId(null);
    setMode("explore");
    handleResetFilters();
  }, [handleResetFilters]);

  // Toggle favorite
  const handleToggleFavorite = useCallback(
    (id: string) => {
      setResources((prev) =>
        prev.map((r) => (r.id === id ? { ...r, favorite: !r.favorite } : r))
      );
      soundEngine.playConnectionPing();
    },
    []
  );

  // Delete resource
  const handleDeleteResource = useCallback((id: string) => {
    setResources((prev) => prev.filter((r) => r.id !== id));
    setSelectedNodeId(null);
    showToast("Resource de-materialized from knowledge universe");
  }, [showToast]);

  // Add or Edit resource
  const handleSaveResource = useCallback(
    (data: Omit<Resource, "id" | "createdAt">, isEditId?: string) => {
      if (isEditId) {
        // Edit existing
        setResources((prev) =>
          prev.map((r) =>
            r.id === isEditId
              ? { ...r, ...data }
              : r
          )
        );
        showToast(`Resource '${data.title}' metadata updated`);
      } else {
        // Create new resource
        const newId = `res-${Date.now()}`;
        const newResource: Resource = {
          ...data,
          id: newId,
          createdAt: new Date().toISOString(),
        };

        setResources((prev) => [newResource, ...prev]);
        soundEngine.playSpawnPortal();
        showToast(`'${data.title}' manifested into ${data.category.toUpperCase()} cluster`);

        // Focus onto the newly spawned node!
        setTimeout(() => {
          setSelectedNodeId(newId);
        }, 300);
      }
    },
    [showToast]
  );

  // Restore seed dataset if empty
  const handleLoadSeedData = useCallback(() => {
    setResources(INITIAL_RESOURCES);
    showToast("Seed research archive loaded (15 nodes interconnected)");
  }, [showToast]);

  // Handle global Escape key to deselect
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (previewResource) {
          setPreviewResource(null);
        } else if (isAddModalOpen) {
          setIsAddModalOpen(false);
        } else if (isFilterOpen) {
          setIsFilterOpen(false);
        } else if (selectedNodeId) {
          setSelectedNodeId(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewResource, isAddModalOpen, isFilterOpen, selectedNodeId]);

  // Matching count calculation for search
  const searchMatchCount = useMemo(() => {
    if (!filters.searchQuery.trim()) return undefined;
    return highlightedNodeIds ? Array.from(highlightedNodeIds).filter((id) => id.startsWith("res-")).length : 0;
  }, [filters.searchQuery, highlightedNodeIds]);

  // Derived active filters state
  const hasActiveFilters = Boolean(
    filters.searchQuery ||
    filters.selectedCategory ||
    filters.selectedType ||
    filters.selectedTechnology ||
    filters.favoritesOnly
  );

  const handleSelectCategoryFromNav = useCallback((catId: string) => {
    setSelectedNodeId(`cat-${catId}`);
    setMode("focus");
    soundEngine.playNodeSelect();
  }, []);

  return (
    <main className={`relative w-screen h-screen ${is2DMode ? "overflow-y-auto select-auto" : "overflow-hidden select-none"} bg-[#070809]`}>
      {/* Background Subtle Architectural Grid */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none opacity-40 z-0" />

      {/* Futuristic Scanline Overlay */}
      <div className="absolute inset-0 scanline-overlay pointer-events-none z-10 opacity-30" />

      {/* Top Navigation & Minimal Toolbar */}
      <GraphToolbar
        searchQuery={filters.searchQuery}
        onSearchChange={(q) => handleUpdateFilters({ searchQuery: q })}
        resultCount={searchMatchCount}
        totalCount={resources.length}
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          soundEngine.playConnectionPing();
        }}
        isFilterOpen={isFilterOpen}
        onToggleFilters={() => setIsFilterOpen(!isFilterOpen)}
        onOpenAddResource={() => {
          setEditResource(null);
          setIsAddModalOpen(true);
        }}
        onResetView={handleResetView}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onToggleReducedMotion={() => setIs2DMode(!is2DMode)}
        is2DMode={is2DMode}
        categories={categories}
        selectedCategoryId={selectedCategoryNode}
        onSelectCategory={handleSelectCategoryFromNav}
        hasActiveFilters={hasActiveFilters}
        hasSelectedNode={Boolean(selectedNode)}
      />

      {/* Filter Panel Flyout */}
      <FilterPanel
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        categories={categories}
        technologies={technologies}
        filters={filters}
        onUpdateFilters={handleUpdateFilters}
        onResetFilters={handleResetFilters}
      />

      {/* Main Experience: 3D Universe or 2D Schematic */}
      {resources.length === 0 ? (
        <EmptyState
          onAddResource={() => setIsAddModalOpen(true)}
          onLoadSeedData={handleLoadSeedData}
        />
      ) : is2DMode ? (
        <StaticExplorer
          resources={resources}
          categories={categories}
          technologies={technologies}
          filters={filters}
          onSelectResource={(r) => {
            setSelectedNodeId(r.id);
            setIs2DMode(false);
          }}
          onOpenPreview={(r) => setPreviewResource(r)}
          onToggleFavorite={handleToggleFavorite}
        />
      ) : (
        <div className="w-full h-full">
          <GraphScene
            nodes={nodes}
            connections={connections}
            mode={mode}
            selectedNode={selectedNode}
            highlightedNodeIds={highlightedNodeIds}
            highlightedConnectionIds={highlightedConnectionIds}
            isDimmed={isDimmed}
            onSelectNode={handleSelectNode}
            onOpenPreview={handleOpenPreview}
          />
        </div>
      )}

      {/* Selected Node Inspector Floating Panel */}
      <ResourcePanel
        node={selectedNode}
        allNodes={nodes}
        onClose={() => setSelectedNodeId(null)}
        onOpenPreview={(r) => setPreviewResource(r)}
        onSelectRelated={(nodeId) => {
          setSelectedNodeId(nodeId);
          soundEngine.playNodeSelect();
        }}
        onToggleFavorite={handleToggleFavorite}
        onDeleteResource={handleDeleteResource}
        onEditResource={(res) => {
          setEditResource(res);
          setIsAddModalOpen(true);
        }}
      />

      {/* Full Browser-like Preview Modal */}
      <ResourcePreview
        resource={previewResource}
        isOpen={Boolean(previewResource)}
        onClose={() => setPreviewResource(null)}
        onEdit={(res) => {
          setPreviewResource(null);
          setEditResource(res);
          setIsAddModalOpen(true);
        }}
        onViewConnections={(res) => {
          setSelectedNodeId(res.id);
          setMode("focus");
        }}
      />

      {/* Add / Edit Resource Modal */}
      <AddResource
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditResource(null);
        }}
        onSave={handleSaveResource}
        categories={categories}
        technologies={technologies}
        editResource={editResource}
      />

      {/* Subtle Bottom Ambient Info Bar */}
      <footer className="absolute bottom-4 left-6 z-10 pointer-events-none hidden sm:flex items-center gap-4 text-[10px] font-mono-tech text-[#7F8988]">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>GRAPH ENGINE ACTIVE</span>
        </div>
        <span>·</span>
        <span>{resources.length} NODES</span>
        <span>·</span>
        <span>{connections.length} CONNECTIONS</span>
        <span>·</span>
        <span>ORBIT: DRAG / ZOOM: SCROLL / SELECT: CLICK</span>
      </footer>

      {/* Floating System Toast */}
      {toastMessage && (
        <div className="absolute bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl glass-panel-glow text-xs font-mono-tech text-[#F1F3F2] border border-[#38BDF8]/40 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-ping" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </main>
  );
}
