"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface OrbitalRingsProps {
  radii?: number[];
  color?: string;
  isMapMode?: boolean;
}

export function OrbitalRings({
  radii = [14, 22, 31, 41, 52],
  color = "#38BDF8",
  isMapMode = false,
}: OrbitalRingsProps) {
  const ringsRef = useRef<THREE.Group>(null);

  // Slow celestial rotation of the coordinate plane
  useFrame((_, delta) => {
    if (ringsRef.current) {
      ringsRef.current.rotation.y += delta * 0.005;
    }
  });

  // Build radial guide lines as primitive THREE.Line objects to avoid SVG <line> type conflict
  const radialLines = useMemo(() => {
    const maxR = radii[radii.length - 1] + 6;
    return [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const rad = (deg * Math.PI) / 180;
      const points = [
        new THREE.Vector3(Math.cos(rad) * 6, 0, Math.sin(rad) * 6),
        new THREE.Vector3(Math.cos(rad) * maxR, 0, Math.sin(rad) * maxR),
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const mat = new THREE.LineBasicMaterial({
        color: "#38BDF8",
        transparent: true,
        opacity: isMapMode ? 0.18 : 0.08,
      });
      return new THREE.Line(geo, mat);
    });
  }, [radii, isMapMode]);

  return (
    <group ref={ringsRef} position={[0, -0.15, 0]}>
      {/* Concentric Celestial Orbit Tracks */}
      {radii.map((radius, i) => (
        <group key={`orbit-ring-${radius}`}>
          {/* Main glowing orbital path */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius - 0.04, radius + 0.04, 96]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? color : "#818CF8"}
              transparent
              opacity={isMapMode ? 0.35 : 0.22}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Faint outer boundary glow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius - 0.25, radius + 0.25, 96]} />
            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.04}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Astronomical Radial Coordinate Grid Lines (using primitive to avoid SVG conflict) */}
      {radialLines.map((lineObj, i) => (
        <primitive key={`radial-${i}`} object={lineObj} />
      ))}
    </group>
  );
}
