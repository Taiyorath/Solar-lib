"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { GraphNode, GraphConnection, GraphMode } from "@/types";
import { CentralNode } from "./CentralNode";
import { CategoryNode } from "./CategoryNode";
import { ResourceNode } from "./ResourceNode";
import { TechnologyNode } from "./TechnologyNode";
import { ConnectionLines } from "./ConnectionLines";
import { CameraController } from "./CameraController";

interface GraphSceneProps {
  nodes: GraphNode[];
  connections: GraphConnection[];
  mode: GraphMode;
  selectedNode: GraphNode | null;
  highlightedNodeIds: Set<string> | null;
  highlightedConnectionIds: Set<string> | null;
  isDimmed: (id: string) => boolean;
  onSelectNode: (node: GraphNode | null) => void;
  onOpenPreview: (node: GraphNode) => void;
  isModalActive?: boolean;
}

// Background atmospheric ambient particles and distant grid
function AtmosphericEnvironment({ isIdle }: { isIdle: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate 800 subtle floating data dust particles
  const particlePositions = useMemo(() => {
    const coords = new Float32Array(800 * 3);
    for (let i = 0; i < 800; i++) {
      coords[i * 3] = (Math.random() - 0.5) * 120;
      coords[i * 3 + 1] = (Math.random() - 0.5) * 70;
      coords[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
    return coords;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current && isIdle) {
      pointsRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <group>
      {/* Distant atmospheric particles */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={800}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          color="#A3ADA9"
          transparent
          opacity={0.35}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Subtle floor grid reference */}
      <gridHelper
        args={[100, 50, "#1E262C", "#0D1114"]}
        position={[0, -12, 0]}
      />
    </group>
  );
}

// World Group with gentle idle rotation
function WorldContent({
  nodes,
  connections,
  selectedNode,
  highlightedConnectionIds,
  isDimmed,
  onSelectNode,
  onOpenPreview,
  isModalActive = false,
}: {
  nodes: GraphNode[];
  connections: GraphConnection[];
  selectedNode: GraphNode | null;
  highlightedConnectionIds: Set<string> | null;
  isDimmed: (id: string) => boolean;
  onSelectNode: (node: GraphNode) => void;
  onOpenPreview: (node: GraphNode) => void;
  isModalActive?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    // If a node is selected, keep still; otherwise gentle cosmic rotation
    if (groupRef.current && !selectedNode) {
      groupRef.current.rotation.y += delta * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Relationships lines */}
      <ConnectionLines
        connections={connections}
        highlightedConnectionIds={highlightedConnectionIds}
      />

      {/* Nodes */}
      {nodes.map((node) => {
        const dimmed = isDimmed(node.id);
        const isSelected = selectedNode?.id === node.id;

        if (node.type === "center") {
          return (
            <CentralNode
              key={node.id}
              node={node}
              isDimmed={dimmed}
              onSelect={onSelectNode}
              isModalActive={isModalActive}
            />
          );
        }

        if (node.type === "category") {
          return (
            <CategoryNode
              key={node.id}
              node={node}
              isSelected={isSelected}
              isDimmed={dimmed}
              onSelect={onSelectNode}
              isModalActive={isModalActive}
            />
          );
        }

        if (node.type === "resource") {
          return (
            <ResourceNode
              key={node.id}
              node={node}
              isSelected={isSelected}
              isDimmed={dimmed}
              onSelect={onSelectNode}
              onDoubleClick={onOpenPreview}
              isModalActive={isModalActive}
            />
          );
        }

        if (node.type === "technology") {
          return (
            <TechnologyNode
              key={node.id}
              node={node}
              isSelected={isSelected}
              isDimmed={dimmed}
              onSelect={onSelectNode}
              isModalActive={isModalActive}
            />
          );
        }

        return null;
      })}
    </group>
  );
}

export function GraphScene({
  nodes,
  connections,
  mode,
  selectedNode,
  highlightedNodeIds,
  highlightedConnectionIds,
  isDimmed,
  onSelectNode,
  onOpenPreview,
  isModalActive = false,
}: GraphSceneProps) {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 20, 44], fov: 45, near: 0.1, far: 250 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        dpr={[1, 2]}
        onPointerDown={(e) => {
          // If clicked directly on the canvas background, deselect
          if ((e.target as HTMLElement).tagName === "CANVAS") {
            onSelectNode(null);
          }
        }}
      >
        {/* Subtle Fog for depth */}
        <fog attach="fog" args={["#070809", 35, 120]} />

        {/* Ambient & Directed Lighting */}
        <ambientLight intensity={0.65} />
        <directionalLight position={[15, 25, 20]} intensity={1.2} color="#F1F3F2" />
        <directionalLight position={[-15, -10, -15]} intensity={0.4} color="#38BDF8" />
        <pointLight position={[0, 0, 0]} intensity={1.5} distance={18} color="#38BDF8" />

        {/* Atmospheric particles and background grid */}
        <AtmosphericEnvironment isIdle={!selectedNode} />

        {/* Camera controller for smooth transitions */}
        <CameraController
          mode={mode}
          selectedNode={selectedNode}
          controlsRef={controlsRef}
        />

        {/* Orbit Controls with enhanced touch support */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={0.65}
          zoomSpeed={0.75}
          panSpeed={0.5}
          maxDistance={110}
          minDistance={5}
          maxPolarAngle={mode === "map" ? Math.PI / 4 : Math.PI / 1.7}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
        />

        {/* Knowledge Universe Group */}
        <WorldContent
          nodes={nodes}
          connections={connections}
          selectedNode={selectedNode}
          highlightedConnectionIds={highlightedConnectionIds}
          isDimmed={isDimmed}
          onSelectNode={onSelectNode}
          onOpenPreview={onOpenPreview}
          isModalActive={isModalActive}
        />
      </Canvas>
    </div>
  );
}
