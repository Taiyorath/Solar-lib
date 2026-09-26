"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Constellations({ radius = 120 }: { radius?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  // Generate constellation star points and connecting segments
  const { linePositions, starPositions } = useMemo(() => {
    const lines: number[] = [];
    const stars: number[] = [];

    // Create 32 distinct constellations across the sky sphere
    const constellationCount = 32;

    for (let c = 0; c < constellationCount; c++) {
      // Pick a center on the celestial sphere
      const phi = Math.acos(-1 + (2 * c) / constellationCount);
      const theta = Math.sqrt(constellationCount * Math.PI) * phi;

      const cx = radius * Math.cos(theta) * Math.sin(phi);
      const cy = radius * Math.cos(phi) * 0.75 + (Math.sin(c) * 15);
      const cz = radius * Math.sin(theta) * Math.sin(phi);

      // Create 4 to 7 stars in this constellation cluster
      const starClusterCount = 4 + (c % 4);
      const clusterStars: [number, number, number][] = [];

      for (let s = 0; s < starClusterCount; s++) {
        const spread = 7 + (s % 3) * 3;
        const sx = cx + (Math.sin(s * 2.3) * spread);
        const sy = cy + (Math.cos(s * 1.7) * spread * 0.8);
        const sz = cz + (Math.sin(s * 1.1) * spread);

        clusterStars.push([sx, sy, sz]);
        stars.push(sx, sy, sz);
      }

      // Connect adjacent stars with lines
      for (let i = 0; i < clusterStars.length - 1; i++) {
        const p1 = clusterStars[i];
        const p2 = clusterStars[i + 1];
        lines.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);

        // Branching constellation line
        if (i === 1 && clusterStars.length > 3) {
          const pBranch = clusterStars[clusterStars.length - 1];
          lines.push(p1[0], p1[1], p1[2], pBranch[0], pBranch[1], pBranch[2]);
        }
      }
    }

    return {
      linePositions: new Float32Array(lines),
      starPositions: new Float32Array(stars),
    };
  }, [radius]);

  // Very slow celestial sphere rotation
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.003;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Constellation Geometric Lines */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#38BDF8"
          transparent
          opacity={0.16}
          linewidth={1}
        />
      </lineSegments>

      {/* Constellation Star Junction Points */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starPositions.length / 3}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.65}
          color="#E0F2FE"
          transparent
          opacity={0.8}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
