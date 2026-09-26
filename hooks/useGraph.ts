import { useMemo } from "react";
import { Resource, Category, Technology, GraphNode, GraphConnection, GraphMode, FilterState } from "@/types";

interface UseGraphProps {
  resources: Resource[];
  categories: Category[];
  technologies: Technology[];
  mode: GraphMode;
  selectedResourceId: string | null;
  selectedCategoryId: string | null;
  selectedTechId: string | null;
  filters: FilterState;
}

export function useGraph({
  resources,
  categories,
  technologies,
  mode,
  selectedResourceId,
  selectedCategoryId,
  selectedTechId,
  filters,
}: UseGraphProps) {
  // 1. Calculate Node Positions
  const { nodes, nodeMap } = useMemo(() => {
    const calculatedNodes: GraphNode[] = [];
    const map = new Map<string, GraphNode>();

    // Central Node: MY LIBRARY
    const centerNode: GraphNode = {
      id: "center-library",
      type: "center",
      label: "MY LIBRARY",
      sublabel: `${resources.length} RESOURCES`,
      position: [0, 0, 0],
      color: "#F1F3F2",
      size: 2.2,
    };
    calculatedNodes.push(centerNode);
    map.set(centerNode.id, centerNode);

    // Celestial Orbital Zones (Solar system concentric planetary architecture)
    const ORBITAL_RADII = [16, 24, 32, 42, 52];

    categories.forEach((cat, index) => {
      // Map category to a specific orbital track
      const orbitIndex = index % ORBITAL_RADII.length;
      const baseRadius = ORBITAL_RADII[orbitIndex];
      // Golden angle distribution around orbit so planets spread out beautifully
      const angle = (index * 2.39996) + (orbitIndex * 0.45);

      const x = Math.cos(angle) * baseRadius;
      const z = Math.sin(angle) * baseRadius;
      // Gentle vertical wave for 3D depth in explore mode; flat on ecliptic in map mode
      const y = mode === "map" ? 0 : Math.sin(angle * 2) * 2.2;

      const catResources = resources.filter((r) => r.category === cat.id);

      const catNode: GraphNode = {
        id: `cat-${cat.id}`,
        type: "category",
        label: cat.label,
        sublabel: `${catResources.length} ITEMS`,
        category: cat.id,
        position: [x, y, z],
        color: cat.accentHex,
        categoryData: cat,
        size: 1.8,
      };

      calculatedNodes.push(catNode);
      map.set(catNode.id, catNode);
    });

    // Group resources by category to position them in clusters around their parent category
    const resourcesByCategory: Record<string, Resource[]> = {};
    resources.forEach((r) => {
      if (!resourcesByCategory[r.category]) {
        resourcesByCategory[r.category] = [];
      }
      resourcesByCategory[r.category].push(r);
    });

    categories.forEach((cat) => {
      const catNode = map.get(`cat-${cat.id}`);
      if (!catNode) return;

      const catRes = resourcesByCategory[cat.id] || [];
      const count = catRes.length;

      catRes.forEach((res, idx) => {
        let px = catNode.position[0];
        let py = catNode.position[1];
        let pz = catNode.position[2];

        if (mode === "map") {
          // Top-down neat radial cluster around category
          const clusterAngle = (idx / Math.max(count, 1)) * Math.PI * 2;
          const clusterDist = 6 + (idx % 2) * 2.5;
          px += Math.cos(clusterAngle) * clusterDist;
          pz += Math.sin(clusterAngle) * clusterDist;
          py = 0;
        } else {
          // 3D cluster around category
          const phi = Math.acos(-1 + (2 * idx) / Math.max(count, 1));
          const theta = Math.sqrt(count * Math.PI) * phi + (idx * 0.75);
          const clusterRadius = 6.5 + (idx % 3) * 1.8;

          px += clusterRadius * Math.cos(theta) * Math.sin(phi);
          py += clusterRadius * Math.cos(phi) * 0.8;
          pz += clusterRadius * Math.sin(theta) * Math.sin(phi);
        }

        const resNode: GraphNode = {
          id: res.id,
          type: "resource",
          label: res.title,
          sublabel: res.technologies?.slice(0, 2).join(" · ") || res.type.toUpperCase(),
          category: res.category,
          position: [px, py, pz],
          color: cat.accentHex,
          resource: res,
          size: 0.95,
        };

        calculatedNodes.push(resNode);
        map.set(resNode.id, resNode);
      });
    });

    // Technology Nodes: Orbiting in outer celestial realm
    const techRadius = mode === "map" ? 62 : 56;
    const techCount = technologies.length;

    technologies.forEach((tech, index) => {
      const angle = (index / techCount) * Math.PI * 2 + 0.3;
      const x = Math.cos(angle) * techRadius;
      const z = Math.sin(angle) * techRadius;
      const y = mode === "map" ? 0 : Math.cos(angle * 3) * 5;

      const techNode: GraphNode = {
        id: `tech-${tech.id}`,
        type: "technology",
        label: tech.name,
        sublabel: tech.category.toUpperCase(),
        position: [x, y, z],
        color: tech.color,
        techData: tech,
        size: 1.1,
      };

      calculatedNodes.push(techNode);
      map.set(techNode.id, techNode);
    });

    return { nodes: calculatedNodes, nodeMap: map };
  }, [resources, categories, technologies, mode]);

  // 2. Generate Knowledge Connections
  const connections = useMemo(() => {
    const list: GraphConnection[] = [];
    const addedPairs = new Set<string>();

    const makeKey = (a: string, b: string) => (a < b ? `${a}--${b}` : `${b}--${a}`);

    // Center -> Category connections
    categories.forEach((cat) => {
      const catNode = nodeMap.get(`cat-${cat.id}`);
      const centerNode = nodeMap.get("center-library");
      if (catNode && centerNode) {
        list.push({
          id: `conn-center-${cat.id}`,
          source: centerNode.id,
          target: catNode.id,
          sourcePos: centerNode.position,
          targetPos: catNode.position,
          strength: "strong",
          type: "center-category",
          color: cat.accentHex,
        });
      }
    });

    // Category -> Resource connections
    resources.forEach((res) => {
      const resNode = nodeMap.get(res.id);
      const catNode = nodeMap.get(`cat-${res.category}`);
      if (resNode && catNode) {
        list.push({
          id: `conn-cat-${res.id}`,
          source: catNode.id,
          target: resNode.id,
          sourcePos: catNode.position,
          targetPos: resNode.position,
          strength: "medium",
          type: "category-resource",
          color: catNode.color,
        });
      }
    });

    // Direct Resource -> Resource connections (relatedIds: STRONG)
    resources.forEach((res) => {
      const resNode = nodeMap.get(res.id);
      if (!resNode || !res.relatedIds) return;

      res.relatedIds.forEach((targetId) => {
        const targetNode = nodeMap.get(targetId);
        if (!targetNode) return;

        const key = makeKey(res.id, targetId);
        if (!addedPairs.has(key)) {
          addedPairs.add(key);
          list.push({
            id: `conn-direct-${res.id}-${targetId}`,
            source: res.id,
            target: targetId,
            sourcePos: resNode.position,
            targetPos: targetNode.position,
            strength: "strong",
            type: "direct-resource",
            color: "#60A5FA",
            animated: true,
          });
        }
      });
    });

    // Technology -> Resource connections (shared technology: MEDIUM)
    technologies.forEach((tech) => {
      const techNode = nodeMap.get(`tech-${tech.id}`);
      if (!techNode) return;

      // Find resources that include this technology
      const matchingRes = resources.filter(
        (r) => r.technologies && r.technologies.some((t) => t.toLowerCase() === tech.name.toLowerCase())
      );

      matchingRes.forEach((res) => {
        const resNode = nodeMap.get(res.id);
        if (!resNode) return;

        const key = makeKey(techNode.id, res.id);
        if (!addedPairs.has(key)) {
          addedPairs.add(key);
          list.push({
            id: `conn-tech-${tech.id}-${res.id}`,
            source: techNode.id,
            target: res.id,
            sourcePos: techNode.position,
            targetPos: resNode.position,
            strength: "medium",
            type: "tech-resource",
            color: tech.color,
          });
        }
      });
    });

    return list;
  }, [resources, categories, technologies, nodeMap]);

  // 3. Highlight / Dim filtering logic
  const { highlightedNodeIds, highlightedConnectionIds, isDimmed } = useMemo(() => {
    const highlightedNodes = new Set<string>();
    const highlightedConns = new Set<string>();
    const query = filters.searchQuery.trim().toLowerCase();

    const hasActiveFilter =
      Boolean(query) ||
      Boolean(filters.selectedCategory) ||
      Boolean(filters.selectedType) ||
      Boolean(filters.selectedTechnology) ||
      filters.favoritesOnly ||
      Boolean(selectedResourceId) ||
      Boolean(selectedCategoryId) ||
      Boolean(selectedTechId);

    if (!hasActiveFilter) {
      // Nothing dimmed
      return {
        highlightedNodeIds: null,
        highlightedConnectionIds: null,
        isDimmed: () => false,
      };
    }

    // 1. If a specific resource is selected (FOCUS on resource)
    if (selectedResourceId) {
      highlightedNodes.add(selectedResourceId);
      const res = resources.find((r) => r.id === selectedResourceId);
      if (res) {
        highlightedNodes.add(`cat-${res.category}`);
        if (res.relatedIds) {
          res.relatedIds.forEach((rid) => highlightedNodes.add(rid));
        }
        if (res.technologies) {
          technologies.forEach((t) => {
            if (res.technologies?.some((rt) => rt.toLowerCase() === t.name.toLowerCase())) {
              highlightedNodes.add(`tech-${t.id}`);
            }
          });
        }
      }
    }

    // 2. If a category is selected (FOCUS on category)
    if (selectedCategoryId || filters.selectedCategory) {
      const catId = selectedCategoryId || filters.selectedCategory;
      highlightedNodes.add(`cat-${catId}`);
      highlightedNodes.add("center-library");
      resources
        .filter((r) => r.category === catId)
        .forEach((r) => highlightedNodes.add(r.id));
    }

    // 3. If a technology is selected
    if (selectedTechId || filters.selectedTechnology) {
      const techName = filters.selectedTechnology || technologies.find((t) => `tech-${t.id}` === selectedTechId)?.name;
      if (techName) {
        technologies
          .filter((t) => t.name.toLowerCase() === techName.toLowerCase())
          .forEach((t) => highlightedNodes.add(`tech-${t.id}`));

        resources
          .filter((r) => r.technologies?.some((t) => t.toLowerCase() === techName.toLowerCase()))
          .forEach((r) => {
            highlightedNodes.add(r.id);
            highlightedNodes.add(`cat-${r.category}`);
          });
      }
    }

    // 4. Type filter
    if (filters.selectedType) {
      resources
        .filter((r) => r.type === filters.selectedType)
        .forEach((r) => {
          highlightedNodes.add(r.id);
          highlightedNodes.add(`cat-${r.category}`);
        });
    }

    // 5. Favorites filter
    if (filters.favoritesOnly) {
      resources
        .filter((r) => r.favorite)
        .forEach((r) => {
          highlightedNodes.add(r.id);
          highlightedNodes.add(`cat-${r.category}`);
        });
    }

    // 6. Search query
    if (query) {
      resources.forEach((r) => {
        const matchTitle = r.title.toLowerCase().includes(query);
        const matchDesc = r.description?.toLowerCase().includes(query);
        const matchCat = r.category.toLowerCase().includes(query);
        const matchTags = r.tags.some((t) => t.toLowerCase().includes(query));
        const matchTech = r.technologies?.some((t) => t.toLowerCase().includes(query));
        const matchType = r.type.toLowerCase().includes(query);

        if (matchTitle || matchDesc || matchCat || matchTags || matchTech || matchType) {
          highlightedNodes.add(r.id);
          highlightedNodes.add(`cat-${r.category}`);
        }
      });

      categories.forEach((cat) => {
        if (cat.label.toLowerCase().includes(query) || cat.description.toLowerCase().includes(query)) {
          highlightedNodes.add(`cat-${cat.id}`);
        }
      });

      technologies.forEach((tech) => {
        if (tech.name.toLowerCase().includes(query) || tech.category.toLowerCase().includes(query)) {
          highlightedNodes.add(`tech-${tech.id}`);
        }
      });
    }

    // Highlight connections connecting any two highlighted nodes
    connections.forEach((conn) => {
      if (highlightedNodes.has(conn.source) && highlightedNodes.has(conn.target)) {
        highlightedConns.add(conn.id);
      }
    });

    return {
      highlightedNodeIds: highlightedNodes,
      highlightedConnectionIds: highlightedConns,
      isDimmed: (nodeId: string) => !highlightedNodes.has(nodeId),
    };
  }, [
    resources,
    categories,
    technologies,
    connections,
    selectedResourceId,
    selectedCategoryId,
    selectedTechId,
    filters,
  ]);

  return {
    nodes,
    nodeMap,
    connections,
    highlightedNodeIds,
    highlightedConnectionIds,
    isDimmed,
  };
}
