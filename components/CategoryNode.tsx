"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GraphNode } from "@/types";

interface CategoryNodeProps {
  node: GraphNode;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (node: GraphNode) => void;
  isModalActive?: boolean;
}

export function CategoryNode({
  node,
  isSelected,
  isDimmed,
  onSelect,
  isModalActive = false,
}: CategoryNodeProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
    }
    if (wireRef.current) {
      wireRef.current.rotation.y -= delta * 0.15;
      wireRef.current.rotation.z += delta * 0.1;
    }
  });

  const scale = hovered || isSelected ? 1.25 : 1.0;
  const opacity = isDimmed ? 0.22 : 1.0;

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
      {/* Faceted Core: Octahedron */}
      <mesh ref={meshRef}>
        <octahedronGeometry args={[node.size, 0]} />
        <meshPhysicalMaterial
          color={node.color}
          emissive={node.color}
          emissiveIntensity={hovered || isSelected ? 0.75 : 0.2}
          roughness={0.15}
          metalness={0.8}
          transmission={0.3}
          transparent
          opacity={0.85 * opacity}
        />
      </mesh>

      {/* Orbiting wireframe envelope */}
      <mesh ref={wireRef}>
        <octahedronGeometry args={[node.size * 1.35, 1]} />
        <meshBasicMaterial
          color={node.color}
          wireframe
          transparent
          opacity={(hovered || isSelected ? 0.6 : 0.22) * opacity}
        />
      </mesh>

      {/* Subtle pulsing accent ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[node.size * 1.5, node.size * 1.58, 32]} />
        <meshBasicMaterial
          color={node.color}
          side={THREE.DoubleSide}
          transparent
          opacity={(hovered || isSelected ? 0.7 : 0.25) * opacity}
        />
      </mesh>

      {/* Technical HTML Tag (Crisp 1:1 scale, no ballooning) */}
      {!isModalActive && (
        <Html
          position={[0, -node.size * 1.3, 0]}
          center
          zIndexRange={[10, 0]}
          style={{
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
            opacity: isSelected ? 1 : hovered ? 0.95 : opacity * 0.8,
            pointerEvents: "none",
          }}
        >
          <div className="flex flex-col items-center select-none text-center whitespace-nowrap">
            <div
              className="px-2 py-0.5 rounded border border-white/10 bg-[#070809]/90 backdrop-blur-md text-[10px] tracking-[0.16em] font-mono-tech font-medium flex items-center gap-1.5 shadow-md"
              style={{
                borderColor: hovered || isSelected ? node.color : "rgba(255,255,255,0.12)",
                color: hovered || isSelected ? "#F1F3F2" : "#CBD5E1",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: node.color }}
              />
              <span>{node.categoryData?.code || node.label.toUpperCase()}</span>
            </div>
            {(hovered || isSelected) && (
              <div className="text-[8px] tracking-wider font-mono-tech text-[#7F8988] mt-0.5 bg-black/70 px-1 rounded">
                {node.sublabel}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
