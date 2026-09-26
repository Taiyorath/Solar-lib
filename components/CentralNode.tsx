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
  const coronaRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.12;
      coreRef.current.rotation.x += delta * 0.05;
    }
    if (coronaRef.current) {
      coronaRef.current.rotation.y -= delta * 0.08;
      // Gentle pulsating breathing effect like a celestial star
      const pulse = 1 + Math.sin(time * 2.0) * 0.04;
      coronaRef.current.scale.set(pulse, pulse, pulse);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x += delta * 0.22;
      ring1Ref.current.rotation.y += delta * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y += delta * -0.18;
      ring2Ref.current.rotation.z += delta * 0.14;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * -0.12;
      ring3Ref.current.rotation.x += delta * 0.18;
    }
  });

  const scale = hovered ? 1.15 : 1.0;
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
      {/* Radiant Solar Sun Light radiating into the cosmos */}
      <pointLight
        color="#FFAA00"
        intensity={hovered ? 3.5 : 2.2}
        distance={45}
        decay={1.8}
      />
      <pointLight
        color="#38BDF8"
        intensity={1.0}
        distance={15}
        decay={2}
      />

      {/* Radiant Glowing Sun Core Sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[node.size * 0.95, 32, 32]} />
        <meshStandardMaterial
          color="#FFF2A8"
          emissive="#FF8F00"
          emissiveIntensity={hovered ? 2.4 : 1.6}
          roughness={0.25}
          metalness={0.1}
          transparent
          opacity={0.96 * opacity}
        />
      </mesh>

      {/* Atmospheric Solar Corona Layer (Additive Blending) */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[node.size * 1.25, 32, 32]} />
        <meshBasicMaterial
          color="#FF9500"
          transparent
          opacity={(hovered ? 0.45 : 0.28) * opacity}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Outer Cyan Cosmic Aura */}
      <mesh>
        <sphereGeometry args={[node.size * 1.55, 24, 24]} />
        <meshBasicMaterial
          color="#38BDF8"
          transparent
          opacity={(hovered ? 0.18 : 0.08) * opacity}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Celestial Equatorial Magnetic Rings */}
      <group ref={ring1Ref}>
        <mesh>
          <torusGeometry args={[node.size * 1.5, 0.025, 16, 64]} />
          <meshBasicMaterial
            color="#FFB300"
            transparent
            opacity={(hovered ? 0.8 : 0.5) * opacity}
          />
        </mesh>
      </group>

      <group ref={ring2Ref}>
        <mesh>
          <torusGeometry args={[node.size * 1.85, 0.02, 16, 64]} />
          <meshBasicMaterial
            color="#38BDF8"
            transparent
            opacity={(hovered ? 0.7 : 0.4) * opacity}
          />
        </mesh>
      </group>

      <group ref={ring3Ref}>
        <mesh>
          <torusGeometry args={[node.size * 2.2, 0.015, 16, 64]} />
          <meshBasicMaterial
            color="#818CF8"
            transparent
            opacity={(hovered ? 0.6 : 0.3) * opacity}
          />
        </mesh>
      </group>

      {/* Technical label attached to the core */}
      {!isModalActive && (
        <Html
          position={[0, -node.size * 1.6, 0]}
          center
          zIndexRange={[10, 0]}
          style={{
            transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            opacity: opacity,
            pointerEvents: "none",
          }}
        >
          <div className="flex flex-col items-center select-none text-center whitespace-nowrap">
            <div className="px-2.5 py-0.5 rounded border border-[#FFB300]/40 bg-[#070809]/90 backdrop-blur-md text-[10px] tracking-[0.25em] font-mono-tech text-[#FCD34D] font-bold shadow-[0_0_15px_-2px_rgba(255,179,0,0.5)]">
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
