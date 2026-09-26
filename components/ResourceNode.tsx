"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GraphNode } from "@/types";

interface ResourceNodeProps {
  node: GraphNode;
  isSelected: boolean;
  isDimmed: boolean;
  onSelect: (node: GraphNode) => void;
  onDoubleClick: (node: GraphNode) => void;
  isModalActive?: boolean;
}

export function ResourceNode({
  node,
  isSelected,
  isDimmed,
  onSelect,
  onDoubleClick,
  isModalActive = false,
}: ResourceNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const res = node.resource;
  const isFavorite = Boolean(res?.favorite);
  const resType = res?.type || "website";

  // Gentle float / idle drift
  useFrame(({ clock }, delta) => {
    if (groupRef.current) {
      const t = clock.getElapsedTime() + (node.position[0] * 0.5);
      // Only drift if not selected
      if (!isSelected) {
        groupRef.current.position.y = node.position[1] + Math.sin(t * 1.5) * 0.15;
      } else {
        groupRef.current.position.y = node.position[1];
      }
      groupRef.current.rotation.y += delta * (isSelected ? 0.3 : 0.1);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.8;
      ringRef.current.rotation.x += delta * 0.5;
    }
  });

  const scale = isSelected ? 1.35 : hovered ? 1.15 : 1.0;
  const opacity = isDimmed ? 0.22 : 1.0;

  // Render physical representation based on resource type
  const renderPhysicalMesh = () => {
    switch (resType) {
      case "website":
        // Floating browser frame: thin extruded box with screen insert
        return (
          <group>
            {/* Outer browser bezel */}
            <mesh>
              <boxGeometry args={[1.3, 0.9, 0.08]} />
              <meshStandardMaterial
                color="#1E262C"
                roughness={0.4}
                metalness={0.7}
                transparent
                opacity={opacity}
              />
            </mesh>
            {/* Glass screen */}
            <mesh position={[0, -0.05, 0.05]}>
              <planeGeometry args={[1.2, 0.7]} />
              <meshBasicMaterial
                color={node.color}
                transparent
                opacity={0.35 * opacity}
              />
            </mesh>
            {/* Top header bar */}
            <mesh position={[0, 0.35, 0.045]}>
              <planeGeometry args={[1.2, 0.1]} />
              <meshBasicMaterial
                color="#2A3640"
                transparent
                opacity={opacity}
              />
            </mesh>
          </group>
        );

      case "github":
        // Code / repository cube with wireframe edges
        return (
          <group>
            <mesh>
              <boxGeometry args={[0.9, 0.9, 0.9]} />
              <meshStandardMaterial
                color="#12171C"
                roughness={0.2}
                metalness={0.8}
                transparent
                opacity={0.9 * opacity}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.92, 0.92, 0.92]} />
              <meshBasicMaterial
                color="#A78BFA"
                wireframe
                transparent
                opacity={(hovered || isSelected ? 0.8 : 0.35) * opacity}
              />
            </mesh>
          </group>
        );

      case "documentation":
        // Floating technical document / angled slab
        return (
          <group rotation={[0.2, 0.2, 0]}>
            <mesh>
              <boxGeometry args={[0.85, 1.15, 0.06]} />
              <meshStandardMaterial
                color="#161F1D"
                roughness={0.3}
                metalness={0.4}
                transparent
                opacity={opacity}
              />
            </mesh>
            {/* Technical grid lines on document */}
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[0.7, 0.9]} />
              <meshBasicMaterial
                color="#34D399"
                wireframe
                transparent
                opacity={0.35 * opacity}
              />
            </mesh>
          </group>
        );

      case "image":
        // Gallery frame
        return (
          <group>
            <mesh>
              <boxGeometry args={[1.1, 1.1, 0.05]} />
              <meshStandardMaterial
                color="#251824"
                roughness={0.2}
                metalness={0.8}
                transparent
                opacity={opacity}
              />
            </mesh>
            <mesh position={[0, 0, 0.035]}>
              <planeGeometry args={[0.95, 0.95]} />
              <meshBasicMaterial
                color="#EC4899"
                transparent
                opacity={0.35 * opacity}
              />
            </mesh>
          </group>
        );

      case "video":
        // Media panel
        return (
          <group>
            <mesh>
              <boxGeometry args={[1.2, 0.75, 0.06]} />
              <meshStandardMaterial
                color="#1F1517"
                roughness={0.3}
                metalness={0.7}
                transparent
                opacity={opacity}
              />
            </mesh>
            {/* Play triangle glyph in center */}
            <mesh position={[0, 0, 0.04]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.18, 0.3, 3]} />
              <meshBasicMaterial
                color="#F87171"
                transparent
                opacity={(hovered || isSelected ? 0.9 : 0.5) * opacity}
              />
            </mesh>
          </group>
        );

      case "tool":
        // Small abstract device / interface
        return (
          <group>
            <mesh>
              <cylinderGeometry args={[0.5, 0.5, 0.35, 16]} />
              <meshStandardMaterial
                color="#221C14"
                roughness={0.3}
                metalness={0.8}
                transparent
                opacity={opacity}
              />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.1, 16]} />
              <meshBasicMaterial
                color="#FB923C"
                transparent
                opacity={0.6 * opacity}
              />
            </mesh>
          </group>
        );

      case "article":
        // Editorial document
        return (
          <group rotation={[0.1, -0.15, 0]}>
            <mesh>
              <boxGeometry args={[0.9, 1.2, 0.05]} />
              <meshStandardMaterial
                color="#211E15"
                roughness={0.4}
                metalness={0.3}
                transparent
                opacity={opacity}
              />
            </mesh>
            {/* Text lines */}
            <mesh position={[0, 0.2, 0.03]}>
              <planeGeometry args={[0.7, 0.04]} />
              <meshBasicMaterial color="#FBBF24" transparent opacity={0.6 * opacity} />
            </mesh>
            <mesh position={[0, 0.05, 0.03]}>
              <planeGeometry args={[0.7, 0.04]} />
              <meshBasicMaterial color="#FBBF24" transparent opacity={0.4 * opacity} />
            </mesh>
            <mesh position={[0, -0.1, 0.03]}>
              <planeGeometry args={[0.7, 0.04]} />
              <meshBasicMaterial color="#FBBF24" transparent opacity={0.4 * opacity} />
            </mesh>
          </group>
        );

      default:
        // Component / modular block
        return (
          <group>
            <mesh>
              <boxGeometry args={[0.8, 0.8, 0.8]} />
              <meshStandardMaterial
                color="#1A1C24"
                roughness={0.2}
                metalness={0.8}
                transparent
                opacity={opacity}
              />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.15, 12]} />
              <meshBasicMaterial
                color="#6366F1"
                transparent
                opacity={0.6 * opacity}
              />
            </mesh>
          </group>
        );
    }
  };

  return (
    <group
      ref={groupRef}
      position={node.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick(node);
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
      {/* Physical 3D Representation */}
      {renderPhysicalMesh()}

      {/* Horizontal Holographic Pedestal for FAVORITES */}
      {isFavorite && (
        <mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.85, 0.88, 32]} />
          <meshBasicMaterial
            color="#F59E0B"
            side={THREE.DoubleSide}
            transparent
            opacity={(hovered || isSelected ? 0.9 : 0.4) * opacity}
          />
        </mesh>
      )}

      {/* Selected Holographic Pedestal Ring */}
      {isSelected && (
        <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.0, 1.05, 32]} />
          <meshBasicMaterial
            color="#38BDF8"
            side={THREE.DoubleSide}
            transparent
            opacity={0.85}
          />
        </mesh>
      )}

      {/* Crisp Technical HUD Label (Fixed crisp screen pixels, no ballooning) */}
      {!isModalActive && (
        <Html
          position={[0, -0.85, 0]}
          center
          zIndexRange={[10, 0]}
          style={{
            transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
            opacity: (hovered || isSelected ? 1 : 0.75) * opacity,
            pointerEvents: "none",
          }}
        >
          <div className="flex flex-col items-center select-none text-center whitespace-nowrap">
            <div
              className={`px-2 py-0.5 rounded text-[10px] font-mono-tech transition-all border flex items-center gap-1.5 shadow-md ${
                isSelected
                  ? "bg-[#0D1114]/95 border-[#38BDF8] text-[#F1F3F2] shadow-[0_0_15px_-2px_rgba(56,189,248,0.5)] font-bold"
                  : hovered
                  ? "bg-[#0D1114]/90 border-white/30 text-[#F1F3F2]"
                  : "bg-[#070809]/80 border-white/10 text-[#CBD5E1]"
              }`}
            >
              {isFavorite && <span className="text-[#F59E0B] text-[9px]">★</span>}
              <span>{node.label}</span>
            </div>
            {isSelected && (
              <div className="text-[8px] tracking-widest font-mono-tech text-[#7F8988] mt-0.5 uppercase bg-black/80 px-1 rounded border border-white/5">
                {node.sublabel}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
