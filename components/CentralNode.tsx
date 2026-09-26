"use client";

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GraphNode } from "@/types";

interface CentralNodeProps {
  node: GraphNode;
  isDimmed: boolean;
  onSelect: (node: GraphNode) => void;
  isModalActive?: boolean;
}

export function CentralNode({ node, isDimmed, onSelect, isModalActive = false }: CentralNodeProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.15;
      coreRef.current.rotation.x += delta * 0.08;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.25;
      ring1Ref.current.rotation.y += delta * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y += delta * -0.2;
      ring2Ref.current.rotation.z += delta * 0.18;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * -0.15;
      ring3Ref.current.rotation.x += delta * 0.22;
    }
  });

  const scale = hovered ? 1.12 : 1.0;
  const opacity = isDimmed ? 0.25 : 1.0;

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
      {/* Dark translucent inner core: Icosahedron */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[node.size, 1]} />
        <meshPhysicalMaterial
          color="#151A1F"
          emissive="#2A3845"
          emissiveIntensity={hovered ? 0.7 : 0.25}
          roughness={0.2}
          metalness={0.8}
          transmission={0.4}
          transparent
          opacity={0.85 * opacity}
          wireframe={false}
        />
      </mesh>

      {/* Wireframe outer shell */}
      <mesh>
        <icosahedronGeometry args={[node.size * 1.05, 1]} />
        <meshBasicMaterial
          color="#38BDF8"
          wireframe
          transparent
          opacity={(hovered ? 0.45 : 0.2) * opacity}
        />
      </mesh>

      {/* Slowly rotating gimbal rings */}
      <group ref={ring1Ref}>
        <mesh>
          <torusGeometry args={[node.size * 1.45, 0.025, 16, 64]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={(hovered ? 0.7 : 0.4) * opacity}
          />
        </mesh>
      </group>

      <group ref={ring2Ref}>
        <mesh>
          <torusGeometry args={[node.size * 1.75, 0.02, 16, 64]} />
          <meshBasicMaterial
            color="#A78BFA"
            transparent
            opacity={(hovered ? 0.6 : 0.3) * opacity}
          />
        </mesh>
      </group>

      <group ref={ring3Ref}>
        <mesh>
          <torusGeometry args={[node.size * 2.05, 0.015, 16, 64]} />
          <meshBasicMaterial
            color="#7F8988"
            transparent
            opacity={(hovered ? 0.5 : 0.2) * opacity}
          />
        </mesh>
      </group>

      {/* Technical label attached to the core */}
      {!isModalActive && (
        <Html
          position={[0, -node.size * 1.5, 0]}
          center
          zIndexRange={[10, 0]}
          style={{
            transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            opacity: opacity,
            pointerEvents: "none",
          }}
        >
          <div className="flex flex-col items-center select-none text-center whitespace-nowrap">
            <div className="px-2.5 py-0.5 rounded border border-white/20 bg-[#070809]/90 backdrop-blur-md text-[10px] tracking-[0.22em] font-mono-tech text-[#F1F3F2] font-semibold shadow-lg">
              {node.label}
            </div>
            <div className="text-[8px] tracking-widest font-mono-tech text-[#7F8988] mt-0.5 uppercase">
              {node.sublabel}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
