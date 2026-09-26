import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GraphMode, GraphNode } from "@/types";

interface UseGraphCameraProps {
  mode: GraphMode;
  selectedNode: GraphNode | null;
  controlsRef: React.RefObject<any>;
}

export function CameraController({ mode, selectedNode, controlsRef }: UseGraphCameraProps) {
  const { camera } = useThree();
  const targetCamPos = useRef(new THREE.Vector3(0, 22, 48));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const isTransitioning = useRef(false);

  // Update target when selected node or mode changes
  useEffect(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const mobileFactor = isMobile ? 1.45 : 1.0;

    if (selectedNode) {
      // Focus on selected node
      const [nx, ny, nz] = selectedNode.position;
      targetLookAt.current.set(nx, ny, nz);

      if (selectedNode.type === "resource") {
        // Close-up offset for resource node
        const dist = (isMobile ? 11 : 8);
        targetCamPos.current.set(nx + (isMobile ? 2 : 4), ny + (isMobile ? 3 : 2.5), nz + dist);
      } else if (selectedNode.type === "category") {
        // Frame the category cluster
        targetCamPos.current.set(nx * 1.35 * mobileFactor, (ny + 8) * mobileFactor, nz * 1.35 * mobileFactor);
      } else if (selectedNode.type === "technology") {
        targetCamPos.current.set(nx * 1.2 * mobileFactor, (ny + 6) * mobileFactor, nz * 1.2 * mobileFactor);
      } else {
        // Center node
        targetCamPos.current.set(0, 10 * mobileFactor, 26 * mobileFactor);
      }
      isTransitioning.current = true;
    } else {
      // No node selected, adapt to graph mode
      if (mode === "map") {
        // Orthographic-like top-down overview
        targetCamPos.current.set(0, 56 * mobileFactor, 3);
        targetLookAt.current.set(0, 0, 0);
      } else if (mode === "focus") {
        targetCamPos.current.set(0, 18 * mobileFactor, 32 * mobileFactor);
        targetLookAt.current.set(0, 0, 0);
      } else {
        // Explore mode: wide cinematic 3D perspective
        targetCamPos.current.set(0, 20 * mobileFactor, 48 * mobileFactor);
        targetLookAt.current.set(0, 0, 0);
      }
      isTransitioning.current = true;
    }
  }, [mode, selectedNode]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    // Smooth lerp camera position and controls target
    const lerpFactor = Math.min(delta * 2.8, 1);
    camera.position.lerp(targetCamPos.current, lerpFactor);

    controlsRef.current.target.lerp(targetLookAt.current, lerpFactor);
    controlsRef.current.update();

    if (camera.position.distanceTo(targetCamPos.current) < 0.1) {
      isTransitioning.current = false;
    }
  });

  return null;
}
