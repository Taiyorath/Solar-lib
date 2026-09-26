"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GraphNode } from "@/types";

interface TechnologyNodeProps {
  node: GraphNode;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (node: GraphNode) => void;
  isModalActive?: boolean;
}

export function TechnologyNode({
  node,
  isSelected,
  isDimmed,
  onSelect,
  isModalActive = false,
}: TechnologyNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.15;
    }
  });

  const scale = hovered || isSelected ? 1.25 : 1.0;
  const opacity = isDimmed ? 0.2 : 1.0;

  return (
    <group
      position={node.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      scale={[scale, scale, scale]}
    >
      {/* Hexagonal prism / chip */}
      <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[node.size, node.size, 0.25, 6]} />
        <meshPhysicalMaterial
          color="#161C22"
          roughness={0.2}
          metalness={0.8}
          transparent
          opacity={0.85 * opacity}
        />
      </mesh>

      {/* Hexagonal wire outline */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[node.size * 1.08, node.size * 1.08, 0.27, 6]} />
        <meshBasicMaterial
          color={node.color}
          wireframe
          transparent
          opacity={(hovered || isSelected ? 0.9 : 0.4) * opacity}
        />
      </mesh>

      {/* Technical HTML Tag (Crisp 1:1 scale) */}
      {!isModalActive && (
        <Html
          position={[0, -node.size * 1.2, 0]}
          center
          zIndexRange={[10, 0]}
          style={{
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
            opacity: (hovered || isSelected ? 1 : 0.75) * opacity,
            pointerEvents: "none",
          }}
        >
          <div className="flex flex-col items-center select-none text-center whitespace-nowrap">
            <div
              className={`px-2 py-0.5 rounded text-[9px] tracking-wider font-mono-tech transition-all border flex items-center gap-1.5 shadow-md ${
                isSelected
                  ? "bg-[#0D1114] border-white text-white ring-1 ring-white/30"
                  : hovered
                  ? "bg-[#0D1114]/90 border-white/30 text-[#F1F3F2]"
                  : "bg-[#070809]/80 border-white/10 text-[#7F8988]"
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-sm"
                style={{ backgroundColor: node.color }}
              />
              {node.label}
            </div>
            <div className="text-[8px] tracking-widest font-mono-tech text-[#4E5756] mt-0.5 uppercase">
              TECH ENTITY
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
