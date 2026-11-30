import { Component, useMemo, type MutableRefObject, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import type { AssemblySpec } from "./types";
import AssemblyScene from "./AssemblyScene";
import AssemblyFallback from "./AssemblyFallback";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { CARTOON, PIXELATE } from "./materials";

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

interface Props {
  spec: AssemblySpec;
  progressRef: MutableRefObject<number>;
  progress: number;
  entering: boolean;
}

export default function AssemblyCanvas({ spec, progressRef, progress, entering }: Props) {
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
  const fallback = <AssemblyFallback spec={spec} progress={progress} state="static" />;
  if (!webgl) return fallback;

  return (
    <Boundary fallback={fallback}>
      <Canvas
        frameloop="demand"
        shadows={CARTOON ? false : "percentage"}
        flat={CARTOON}
        resize={{ debounce: 0, scroll: false }}
        dpr={PIXELATE ? 0.5 : [1, 1.5]}
        camera={{ fov: spec.camera.fov, position: spec.camera.position }}
        gl={{ antialias: !PIXELATE, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: new URLSearchParams(location.search).has("capture") }}
        aria-hidden="true"
      >
        <AssemblyScene spec={spec} progressRef={progressRef} progress={progress} reducedMotion={reducedMotion} entering={entering} />
      </Canvas>
    </Boundary>
  );
}
