export type ResourceType =
  | "website"
  | "github"
  | "documentation"
  | "article"
  | "video"
  | "tool"
  | "image"
  | "component";

export interface Resource {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
  category: string;
  description?: string;
  thumbnail?: string;
  tags: string[];
  technologies?: string[];
  relatedIds?: string[];
  createdAt: string;
  favorite?: boolean;
  // Extra metadata
  stars?: number;
  owner?: string;
  author?: string;
  readingTime?: string;
  isNew?: boolean; // For newly added animation portal
}

export interface Category {
  id: string;
  label: string;
  code: string;
  description: string;
  color: string;
  accentHex: string;
  iconName: string;
}

export interface Technology {
  id: string;
  name: string;
  category: string;
  color: string;
  description: string;
  url?: string;
}

export interface GraphNode {
  id: string;
  type: "center" | "category" | "resource" | "technology";
  label: string;
  sublabel?: string;
  category?: string;
  position: [number, number, number];
  targetPosition?: [number, number, number];
  color: string;
  resource?: Resource;
  categoryData?: Category;
  techData?: Technology;
  size: number;
}

export interface GraphConnection {
  id: string;
  source: string;
  target: string;
  sourcePos: [number, number, number];
  targetPos: [number, number, number];
  strength: "strong" | "medium" | "weak";
  type: "category-resource" | "tech-resource" | "direct-resource" | "center-category";
  color: string;
  animated?: boolean;
}

export type GraphMode = "explore" | "focus" | "map";

export interface FilterState {
  searchQuery: string;
  selectedCategory: string | null;
  selectedType: ResourceType | null;
  selectedTechnology: string | null;
  favoritesOnly: boolean;
}
