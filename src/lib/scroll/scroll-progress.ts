/**
 * Mutable shared store read inside React Three Fiber's useFrame loop
 * so scroll and pointer updates drive 3D transforms at 60 FPS with zero React re-renders.
 */
export const scrollSceneState = {
  /** Normalized scroll progress for the current page (0.0 -> 1.0) */
  progress: 0,
  /** Current scroll velocity for subtle kinetic response */
  velocity: 0,
  /** Normalized desktop pointer coordinates (-1 -> 1) */
  pointerX: 0,
  pointerY: 0,
  /** Current active public pathname */
  pathname: "/",
};
