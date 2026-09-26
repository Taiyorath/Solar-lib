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
import { OrbitalRings } from "./OrbitalRings";
import { AsteroidBelt } from "./AsteroidBelt";
import { Constellations } from "./Constellations";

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

// Nebula-like deep-space particle cloud
function NebulaClouds() {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const coords = new Float32Array(2400 * 3);
    for (let i = 0; i < 2400; i++) {
      // Distribute in a thick disc + halo arrangement
      const r = 20 + Math.random() * 80;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI * 0.6;
      coords[i * 3] = r * Math.cos(theta) * Math.cos(phi);
      coords[i * 3 + 1] = r * Math.sin(phi) * (Math.random() > 0.5 ? 1 : -1);
      coords[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi);
    }
    return coords;
  }, []);

  const colors = useMemo(() => {
    const col = new Float32Array(2400 * 3);
    const palette = [
      new THREE.Color("#1E3A5F"), // deep blue
      new THREE.Color("#0D1B2A"), // space black
      new THREE.Color("#38BDF8"), // cyan accent
      new THREE.Color("#818CF8"), // indigo
      new THREE.Color("#2D1B47"), // purple
    ];
    for (let i = 0; i < 2400; i++) {
      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c.r * (0.5 + Math.random() * 0.7);
      col[i * 3 + 1] = c.g * (0.5 + Math.random() * 0.7);
      col[i * 3 + 2] = c.b * (0.5 + Math.random() * 0.7);
    }
    return col;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.008;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={2400} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={2400} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.22}
        vertexColors
        transparent
        opacity={0.28}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// Background atmospheric ambient particles and distant grid
function AtmosphericEnvironment({ isIdle }: { isIdle: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate subtle floating data-dust particles in the inner zone
  const particlePositions = useMemo(() => {
    const coords = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const r = 3 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;
      coords[i * 3] = r * Math.cos(theta) * Math.cos(phi);
      coords[i * 3 + 1] = r * Math.sin(phi);
      coords[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi);
    }
    return coords;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current && isIdle) {
      pointsRef.current.rotation.y += delta * 0.012;
    }
  });

  return (
    <group>
      {/* Inner atmospheric mist */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={600}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color="#7DD3FC"
          transparent
          opacity={0.22}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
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
  mode,
}: {
  nodes: GraphNode[];
  connections: GraphConnection[];
  selectedNode: GraphNode | null;
  highlightedConnectionIds: Set<string> | null;
  isDimmed: (id: string) => boolean;
  onSelectNode: (node: GraphNode) => void;
  onOpenPreview: (node: GraphNode) => void;
  isModalActive?: boolean;
  mode: GraphMode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    // Gentle cosmic rotation only when idle and no node selected
    if (groupRef.current && !selectedNode) {
      groupRef.current.rotation.y += delta * 0.018;
    }
  });

  // Orbital radii matching useGraph.ts ORBITAL_RADII + tech ring
  const categoryOrbits = [16, 24, 32, 42, 52];
  const techRingRadius = 60;
  // Asteroid belt sits between categories and tech nodes
  const asteroidInner = 54;
  const asteroidOuter = 59;

  return (
    <group ref={groupRef}>
      {/* ── COSMETIC LAYER: Solar system orbital architecture ── */}

      {/* Orbital track rings for category planets */}
      <OrbitalRings
        radii={categoryOrbits}
        color="#38BDF8"
        isMapMode={mode === "map"}
      />

      {/* Asteroid belt: debris between category orbits and tech ring */}
      <AsteroidBelt
        innerRadius={asteroidInner}
        outerRadius={asteroidOuter}
        count={1200}
      />

      {/* Outer tech ring — subtle thin glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <ringGeometry args={[techRingRadius - 0.08, techRingRadius + 0.08, 128]} />
        <meshBasicMaterial color="#818CF8" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>

      {/* ── DATA LAYER: Connections and Nodes ── */}

      {/* Relationship lines */}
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
        camera={{ position: [0, 28, 58], fov: 52, near: 0.1, far: 600 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        dpr={[1, 2]}
        onPointerDown={(e) => {
          // Clicking bare canvas deselects
          if ((e.target as HTMLElement).tagName === "CANVAS") {
            onSelectNode(null);
          }
        }}
      >
        {/* Deep-space fog for infinite depth illusion */}
        <fog attach="fog" args={["#020408", 55, 320]} />

        {/* ── LIGHTING ── */}
        <ambientLight intensity={0.45} color="#8EC5FC" />
        {/* Sun-like point light at center */}
        <pointLight position={[0, 0, 0]} intensity={3.5} distance={30} color="#FDE68A" />
        <pointLight position={[0, 0, 0]} intensity={1.2} distance={65} color="#38BDF8" />
        {/* Rim / fill lights */}
        <directionalLight position={[30, 40, 20]} intensity={0.9} color="#E0F2FE" />
        <directionalLight position={[-25, -15, -20]} intensity={0.3} color="#818CF8" />

        {/* ── DEEP SPACE BACKGROUND ── */}

        {/* Distant star field — high count for immersive sky */}
        <Stars
          radius={280}
          depth={60}
          count={7000}
          factor={3.5}
          saturation={0.4}
          fade
          speed={0.4}
        />

        {/* Constellation patterns on the celestial sphere */}
        <Constellations radius={200} />

        {/* Nebula-like color clouds throughout space */}
        <NebulaClouds />

        {/* Inner atmospheric mist near center */}
        <AtmosphericEnvironment isIdle={!selectedNode} />

        {/* ── CONTROLS & CAMERA ── */}

        {/* Camera controller for smooth node-focus transitions */}
        <CameraController
          mode={mode}
          selectedNode={selectedNode}
          controlsRef={controlsRef}
        />

        {/* OrbitControls — optimized for trackpad + mouse */}
        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.055}
          // Rotation
          rotateSpeed={0.55}
          // Zoom — works with trackpad pinch & scroll wheel
          zoomSpeed={1.0}
          enableZoom={true}
          // Pan — two-finger drag on trackpad
          panSpeed={0.6}
          enablePan={true}
          screenSpacePanning={true}
          // Distance limits
          maxDistance={220}
          minDistance={4}
          // Polar angle — allow full 3D vertical rotation
          maxPolarAngle={mode === "map" ? Math.PI / 2.2 : Math.PI}
          minPolarAngle={mode === "map" ? Math.PI / 4 : 0}
          // Touch gestures
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
        />

        {/* ── SCENE CONTENT ── */}
        <WorldContent
          nodes={nodes}
          connections={connections}
          selectedNode={selectedNode}
          highlightedConnectionIds={highlightedConnectionIds}
          isDimmed={isDimmed}
          onSelectNode={onSelectNode}
          onOpenPreview={onOpenPreview}
          isModalActive={isModalActive}
          mode={mode}
        />
      </Canvas>
    </div>
  );
}
