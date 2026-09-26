"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface AsteroidBeltProps {
  innerRadius?: number;
  outerRadius?: number;
  count?: number;
}

export function AsteroidBelt({
  innerRadius = 32,
  outerRadius = 38,
  count = 900,
}: AsteroidBeltProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const baseColor = new THREE.Color("#7F8988");
    const accentColor = new THREE.Color("#38BDF8");
    const warmColor = new THREE.Color("#F59E0B");

    for (let i = 0; i < count; i++) {
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 2.8;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      // Color variation: rocky gray, icy cyan, and metallic amber
      const rand = Math.random();
      const chosenColor = rand > 0.85 ? accentColor : rand > 0.7 ? warmColor : baseColor;
      col[i * 3] = chosenColor.r * (0.8 + Math.random() * 0.4);
      col[i * 3 + 1] = chosenColor.g * (0.8 + Math.random() * 0.4);
      col[i * 3 + 2] = chosenColor.b * (0.8 + Math.random() * 0.4);
    }

    return { positions: pos, colors: col };
  }, [innerRadius, outerRadius, count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        vertexColors
        transparent
        opacity={0.65}
        sizeAttenuation
      />
    </points>
  );
}
