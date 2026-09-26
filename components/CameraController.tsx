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
  const targetCamPos = useRef(new THREE.Vector3(0, 24, 52));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const isTransitioning = useRef(true);

  // When user interacts with OrbitControls (drag with mouse pad, pinch zoom, wheel),
  // immediately stop programmatic camera lerp so controls have 100% free responsiveness!
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const handleUserInteracting = () => {
      isTransitioning.current = false;
    };

    controls.addEventListener("start", handleUserInteracting);
    return () => {
      controls.removeEventListener("start", handleUserInteracting);
    };
  }, [controlsRef]);

  // Update target when selected node or mode changes
  useEffect(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const mobileFactor = isMobile ? 1.4 : 1.0;

    if (selectedNode) {
      const [nx, ny, nz] = selectedNode.position;
      targetLookAt.current.set(nx, ny, nz);

      if (selectedNode.type === "resource") {
        const dist = isMobile ? 12 : 9;
        targetCamPos.current.set(nx + (isMobile ? 2 : 4), ny + (isMobile ? 3 : 2.5), nz + dist);
      } else if (selectedNode.type === "category") {
        targetCamPos.current.set(nx * 1.35 * mobileFactor, (ny + 10) * mobileFactor, nz * 1.35 * mobileFactor);
      } else if (selectedNode.type === "technology") {
        targetCamPos.current.set(nx * 1.2 * mobileFactor, (ny + 8) * mobileFactor, nz * 1.2 * mobileFactor);
      } else {
        targetCamPos.current.set(0, 14 * mobileFactor, 32 * mobileFactor);
      }
      isTransitioning.current = true;
    } else {
      if (mode === "map") {
        targetCamPos.current.set(0, 65 * mobileFactor, 4);
        targetLookAt.current.set(0, 0, 0);
      } else if (mode === "focus") {
        targetCamPos.current.set(0, 22 * mobileFactor, 38 * mobileFactor);
        targetLookAt.current.set(0, 0, 0);
      } else {
        targetCamPos.current.set(0, 25 * mobileFactor, 54 * mobileFactor);
        targetLookAt.current.set(0, 0, 0);
      }
      isTransitioning.current = true;
    }
  }, [mode, selectedNode]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isTransitioning.current) {
      const lerpFactor = Math.min(delta * 3.2, 1);
      camera.position.lerp(targetCamPos.current, lerpFactor);
      controlsRef.current.target.lerp(targetLookAt.current, lerpFactor);

      if (camera.position.distanceTo(targetCamPos.current) < 0.15) {
        isTransitioning.current = false;
      }
    }

    controlsRef.current.update();
  });

  return null;
}
