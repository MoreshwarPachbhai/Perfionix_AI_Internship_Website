"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollSceneState } from "@/lib/scroll/scroll-progress";

interface AmbientParticlesSceneProps {
  isLowPower: boolean;
}

export function AmbientParticlesScene({ isLowPower }: AmbientParticlesSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();

  const count = isLowPower ? 36 : 85;

  const nodes = useMemo(() => {
    const items: { x: number; y: number; z: number; scale: number; phase: number }[] = [];
    for (let i = 0; i < count; i++) {
      const spreadX = (((i * 73) % 100) / 100 - 0.5) * 10;
      const spreadY = (((i * 41) % 100) / 100 - 0.5) * 6.5;
      const spreadZ = (((i * 29) % 100) / 100 - 0.5) * 4.5 - 1.5;
      items.push({
        x: spreadX,
        y: spreadY,
        z: spreadZ,
        scale: 0.025 + ((i * 11) % 4) * 0.01,
        phase: i * 0.6,
      });
    }
    return items;
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const px = scrollSceneState.pointerX;
    const py = scrollSceneState.pointerY;
    const p = scrollSceneState.progress;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * 0.14 + p * 0.35,
        Math.min(1, delta * 2.2)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        py * 0.1,
        Math.min(1, delta * 2.2)
      );
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px * 0.25, Math.min(1, delta * 2));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py * 0.2, Math.min(1, delta * 2));

    if (meshRef.current) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        dummy.position.set(
          n.x,
          n.y + Math.sin(t * 0.45 + n.phase) * 0.18,
          n.z
        );
        dummy.scale.setScalar(n.scale);
        dummy.updateMatrix();
        meshRef.current.setMatrixAt(i, dummy.matrix);
      }
      meshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
      </instancedMesh>
    </group>
  );
}
