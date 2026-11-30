import { lazy, Suspense, type MutableRefObject } from "react";
import type { AssemblySpec } from "./types";
import AssemblyFallback from "./AssemblyFallback";

// 3D code is split out so text and navigation never wait for it.
const AssemblyCanvas = lazy(() => import("./AssemblyCanvas"));

interface Props {
  spec: AssemblySpec;
  progressRef: MutableRefObject<number>;
  progress: number;
  entering?: boolean;
}

export default function AssemblyView({ spec, progressRef, progress, entering = false }: Props) {
  return (
    <div className="assembly-view">
      <Suspense fallback={<AssemblyFallback spec={spec} progress={progress} state="loading" />}>
        <AssemblyCanvas spec={spec} progressRef={progressRef} progress={progress} entering={entering} />
      </Suspense>
    </div>
  );
}
