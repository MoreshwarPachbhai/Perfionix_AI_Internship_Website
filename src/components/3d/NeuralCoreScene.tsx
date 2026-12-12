"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollSceneState } from "@/lib/scroll/scroll-progress";

interface NeuralCoreSceneProps {
  isLowPower: boolean;
  subtleMode?: boolean;
}

const FRESNEL_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRESNEL_FRAGMENT = `
  uniform vec3 uColorInner;
  uniform vec3 uColorMid;
  uniform vec3 uColorRim;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(0.0, dot(viewDir, normal)), 2.5);
    float horizon = smoothstep(-0.2, 0.9, normal.y);
    vec3 rimCol = mix(uColorMid, uColorRim, horizon);
    vec3 col = mix(uColorInner, rimCol, fresnel);
    float alpha = mix(0.45, 0.98, fresnel) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

export function NeuralCoreScene({ isLowPower, subtleMode = false }: NeuralCoreSceneProps) {
  const coreGroupRef = useRef<THREE.Group>(null);
  const innerWireRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();

  const nodeCount = isLowPower ? 55 : 150;

  const { nodes, lineGeometry } = useMemo(() => {
    const pts: { pos: THREE.Vector3; speed: number; phase: number; scale: number }[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const radius = 2.65 + ((i * 37) % 100) * 0.032;
      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const pos = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.78,
        radius * Math.sin(phi) * Math.sin(theta)
      );
      pts.push({
        pos,
        speed: 0.25 + ((i * 13) % 10) * 0.04,
        phase: i * 0.45,
        scale: 0.028 + ((i * 7) % 5) * 0.008,
      });
    }

    const linePositions: number[] = [];
    const maxDist = isLowPower ? 1.85 : 1.7;
    for (let i = 0; i < pts.length; i++) {
      let connections = 0;
      for (let j = i + 1; j < pts.length; j++) {
        if (connections >= 3) break;
        if (pts[i].pos.distanceTo(pts[j].pos) < maxDist) {
          linePositions.push(
            pts[i].pos.x,
            pts[i].pos.y,
            pts[i].pos.z,
            pts[j].pos.x,
            pts[j].pos.y,
            pts[j].pos.z
          );
          connections++;
        }
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));

    return { nodes: pts, lineGeometry: geom };
  }, [nodeCount, isLowPower]);

  const fresnelMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FRESNEL_VERTEX,
        fragmentShader: FRESNEL_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColorInner: { value: new THREE.Color("#0b0f19") },
          uColorMid: { value: new THREE.Color("#38bdf8") },
          uColorRim: { value: new THREE.Color("#fde047") },
          uOpacity: { value: subtleMode ? 0.42 : 0.94 },
        },
      }),
    [subtleMode]
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    return () => {
      lineGeometry.dispose();
      fresnelMaterial.dispose();
    };
  }, [lineGeometry, fresnelMaterial]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const p = scrollSceneState.progress;
    const px = scrollSceneState.pointerX;
    const py = scrollSceneState.pointerY;

    let targetX = 0;
    let targetY = subtleMode ? -0.4 : -1.05;
    let targetZ = subtleMode ? -1.8 : 0.15;
    let targetScale = subtleMode ? 0.78 : 1.15;

    if (!subtleMode) {
      if (p < 0.25) {
        const k = p / 0.25;
        targetX = THREE.MathUtils.lerp(0, 1.35, k);
        targetY = THREE.MathUtils.lerp(-1.05, -0.1, k);
        targetZ = THREE.MathUtils.lerp(0.15, -0.85, k);
        targetScale = THREE.MathUtils.lerp(1.15, 0.88, k);
      } else if (p < 0.58) {
        const k = (p - 0.25) / 0.33;
        targetX = THREE.MathUtils.lerp(1.35, -1.35, k);
        targetY = THREE.MathUtils.lerp(-0.1, 0.1, k);
        targetZ = THREE.MathUtils.lerp(-0.85, -0.5, k);
        targetScale = THREE.MathUtils.lerp(0.88, 0.92, k);
      } else if (p < 0.84) {
        const k = (p - 0.58) / 0.26;
        targetX = THREE.MathUtils.lerp(-1.35, 0.95, k);
        targetY = THREE.MathUtils.lerp(0.1, 0.2, k);
        targetZ = THREE.MathUtils.lerp(-0.5, -1.0, k);
        targetScale = THREE.MathUtils.lerp(0.92, 0.82, k);
      } else {
        const k = (p - 0.84) / 0.16;
        targetX = THREE.MathUtils.lerp(0.95, 0, k);
        targetY = THREE.MathUtils.lerp(0.2, -0.35, k);
        targetZ = THREE.MathUtils.lerp(-1.0, -0.6, k);
        targetScale = THREE.MathUtils.lerp(0.82, 0.98, k);
      }
    }

    if (coreGroupRef.current) {
      coreGroupRef.current.position.x = THREE.MathUtils.lerp(
        coreGroupRef.current.position.x,
        targetX + px * 0.22,
        Math.min(1, delta * 3.2)
      );
      coreGroupRef.current.position.y = THREE.MathUtils.lerp(
        coreGroupRef.current.position.y,
        targetY + py * 0.16,
        Math.min(1, delta * 3.2)
      );
      coreGroupRef.current.position.z = THREE.MathUtils.lerp(
        coreGroupRef.current.position.z,
        targetZ,
        Math.min(1, delta * 3.2)
      );

      const s = THREE.MathUtils.lerp(
        coreGroupRef.current.scale.x,
        targetScale,
        Math.min(1, delta * 3.2)
      );
      coreGroupRef.current.scale.setScalar(s);

      coreGroupRef.current.rotation.y += delta * 0.12;
      coreGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        coreGroupRef.current.rotation.x,
        py * 0.16 + p * 0.45,
        Math.min(1, delta * 2.5)
      );
    }

    if (innerWireRef.current) {
      innerWireRef.current.rotation.y -= delta * 0.22;
      innerWireRef.current.rotation.z += delta * 0.08;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.16;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, px * 0.35, Math.min(1, delta * 2.5));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, py * 0.22, Math.min(1, delta * 2.5));
    camera.lookAt(0, 0, 0);

    if (particlesRef.current) {
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const bob = Math.sin(t * n.speed + n.phase) * 0.08;
        dummy.position.set(n.pos.x, n.pos.y + bob, n.pos.z);
        dummy.scale.setScalar(n.scale * (1 + Math.sin(t * 1.4 + n.phase) * 0.18));
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={coreGroupRef}>
      {/* Central Glowing Horizon Orb */}
      <mesh>
        <sphereGeometry args={[1.38, isLowPower ? 28 : 48, isLowPower ? 28 : 48]} />
        <primitive object={fresnelMaterial} attach="material" />
      </mesh>

      {/* Outer Neural Wireframe */}
      <mesh ref={innerWireRef}>
        <icosahedronGeometry args={[1.48, isLowPower ? 1 : 2]} />
        <meshBasicMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={subtleMode ? 0.12 : 0.2}
        />
      </mesh>

      {/* Warm Gold Horizon Orbital Ring */}
      <mesh ref={ringRef} rotation={[Math.PI * 0.41, 0.18, 0]}>
        <torusGeometry args={[1.92, 0.015, 12, isLowPower ? 48 : 88]} />
        <meshBasicMaterial
          color="#facc15"
          transparent
          opacity={subtleMode ? 0.18 : 0.42}
        />
      </mesh>

      {/* Synapse Lines */}
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial
          color="#38bdf8"
          transparent
          opacity={subtleMode ? 0.1 : 0.18}
        />
      </lineSegments>

      {/* Instanced Neural Nodes */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, nodeCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color="#fde68a"
          transparent
          opacity={subtleMode ? 0.5 : 0.78}
        />
      </instancedMesh>
    </group>
  );
}
