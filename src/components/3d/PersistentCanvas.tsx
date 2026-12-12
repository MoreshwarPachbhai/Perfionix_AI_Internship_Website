"use client";

import { Canvas } from "@react-three/fiber";
import { NeuralCoreScene } from "./NeuralCoreScene";
import { AmbientParticlesScene } from "./AmbientParticlesScene";

interface PersistentCanvasProps {
  pathname: string;
  isLowPower: boolean;
  paused: boolean;
}

export default function PersistentCanvas({
  pathname,
  isLowPower,
  paused,
}: PersistentCanvasProps) {
  const isHome = pathname === "/";
  const isModules = pathname.startsWith("/modules");

  return (
    <Canvas
      dpr={isLowPower ? [1, 1.5] : [1, 2]}
      frameloop={paused ? "never" : "always"}
      camera={{ position: [0, 0, 5.4], fov: 48, near: 0.1, far: 40 }}
      gl={{
        antialias: !isLowPower,
        powerPreference: "high-performance",
        alpha: true,
      }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 4, 4]} intensity={1.2} color="#22d3ee" />
      <pointLight position={[-4, -3, 2]} intensity={0.8} color="#6366f1" />

      {isHome ? (
        <NeuralCoreScene isLowPower={isLowPower} />
      ) : isModules ? (
        <NeuralCoreScene isLowPower={isLowPower} subtleMode />
      ) : (
        <AmbientParticlesScene isLowPower={isLowPower} />
      )}
    </Canvas>
  );
}
