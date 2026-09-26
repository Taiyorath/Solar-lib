"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GraphConnection } from "@/types";

interface ConnectionLinesProps {
  connections: GraphConnection[];
  highlightedConnectionIds: Set<string> | null;
}

export function ConnectionLines({ connections, highlightedConnectionIds }: ConnectionLinesProps) {
  const pulsesRef = useRef<THREE.Points>(null);

  // Group connections by strength for visual hierarchy
  const { lineSegmentsGeom, colorsArray } = useMemo(() => {
    const points: number[] = [];
    const colors: number[] = [];

    connections.forEach((conn) => {
      const isHighlighted = highlightedConnectionIds ? highlightedConnectionIds.has(conn.id) : true;
      const isDimmed = highlightedConnectionIds ? !highlightedConnectionIds.has(conn.id) : false;

      // Positions
      points.push(...conn.sourcePos);
      points.push(...conn.targetPos);

      // Color and opacity calculation
      const c = new THREE.Color(conn.color || "#7F8988");
      let alpha = 0.15; // default subtle

      if (conn.strength === "strong") {
        alpha = 0.45;
      } else if (conn.strength === "medium") {
        alpha = 0.25;
      }

      if (isHighlighted && highlightedConnectionIds) {
        alpha = 0.95;
      } else if (isDimmed) {
        alpha = 0.04;
      }

      // Encode RGB multiplied by alpha for additive blending
      colors.push(c.r * alpha, c.g * alpha, c.b * alpha);
      colors.push(c.r * alpha, c.g * alpha, c.b * alpha);
    });

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geom.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    return { lineSegmentsGeom: geom, colorsArray: colors };
  }, [connections, highlightedConnectionIds]);

  // Subtle traveling pulses along active strong connections
  const activePulses = useMemo(() => {
    const active = connections.filter((c) => c.strength === "strong" || (highlightedConnectionIds && highlightedConnectionIds.has(c.id)));
    const particlePositions = new Float32Array(active.length * 3);
    return { list: active, positions: particlePositions };
  }, [connections, highlightedConnectionIds]);

  useFrame(({ clock }) => {
    if (!pulsesRef.current || activePulses.list.length === 0) return;
    const posAttr = pulsesRef.current.geometry?.attributes?.position as THREE.BufferAttribute | undefined;
    if (!posAttr || posAttr.count !== activePulses.list.length) return;

    const time = clock.getElapsedTime() * 0.8;

    activePulses.list.forEach((conn, i) => {
      // Progress from 0 to 1 along connection line
      const progress = ((time + i * 0.35) % 1);
      const px = conn.sourcePos[0] + (conn.targetPos[0] - conn.sourcePos[0]) * progress;
      const py = conn.sourcePos[1] + (conn.targetPos[1] - conn.sourcePos[1]) * progress;
      const pz = conn.sourcePos[2] + (conn.targetPos[2] - conn.sourcePos[2]) * progress;

      posAttr.setXYZ(i, px, py, pz);
    });

    posAttr.needsUpdate = true;
  });

  const linesKey = `lines-${connections.length}-${highlightedConnectionIds ? highlightedConnectionIds.size : "all"}`;
  const pulsesKey = `pulses-${activePulses.list.length}`;

  return (
    <group>
      {/* Batched Line Segments for 60FPS high performance */}
      <lineSegments key={linesKey} geometry={lineSegmentsGeom}>
        <lineBasicMaterial
          vertexColors
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      {/* Dynamic Data Pulses traveling along relationships */}
      {activePulses.list.length > 0 && (
        <points key={pulsesKey} ref={pulsesRef}>
          <bufferGeometry key={`pulse-geom-${activePulses.list.length}`}>
            <bufferAttribute
              attach="attributes-position"
              count={activePulses.list.length}
              array={activePulses.positions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.25}
            color="#38BDF8"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
}
