"use client";

import React, { Component, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { scrollSceneState } from "@/lib/scroll/scroll-progress";

const PersistentCanvas = dynamic(() => import("./PersistentCanvas"), {
  ssr: false,
});

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function SceneShell() {
  const pathname = usePathname() || "/";
  const isRegisterPage = pathname.startsWith("/register");

  const [canRender3D, setCanRender3D] = useState(false);
  const [isLowPower, setIsLowPower] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    scrollSceneState.pathname = pathname;
    scrollSceneState.progress = 0;
  }, [pathname]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const webglOk = checkWebGLSupport();

    if (reducedMotion || !webglOk) {
      setCanRender3D(false);
      return;
    }

    const lowPower =
      window.innerWidth < 768 ||
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4);

    setIsLowPower(lowPower);
    setCanRender3D(true);

    const onVisibilityChange = () => {
      setIsTabHidden(document.visibilityState === "hidden");
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      scrollSceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      scrollSceneState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const fallbackBackdrop = <div className="neural-fallback-bg h-full w-full" />;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Always render base dark gradient underneath for crisp contrast */}
      <div className="neural-fallback-bg absolute inset-0" />

      {/* No heavy 3D on Registration page */}
      {!isRegisterPage && canRender3D ? (
        <WebGLErrorBoundary fallback={fallbackBackdrop}>
          <div className="absolute inset-0">
            <PersistentCanvas
              pathname={pathname}
              isLowPower={isLowPower}
              paused={isTabHidden}
            />
          </div>
        </WebGLErrorBoundary>
      ) : null}

      {/* Contrast scrim so foreground text always meets readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#090a0f]/45 via-transparent to-[#090a0f]/85" />
    </div>
  );
}
