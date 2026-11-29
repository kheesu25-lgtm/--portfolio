import type { PartSpec, Vec3 } from "./types";

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

const partWindows = [[0, 0.23], [0.18, 0.41], [0.36, 0.59], [0.54, 0.77], [0.72, 0.95]] as const;

export function assemblyStep(index: 0 | 1 | 2 | 3 | 4): Pick<PartSpec, "start" | "end" | "motion"> {
  const [start, end] = partWindows[index];
  return { start, end, motion: "explode" };
}

/** Shared easing language: power2.out and power3.inOut. */
export const power2Out = (t: number) => 1 - (1 - t) ** 2;
export const power3InOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export const STAGES = [
  { max: 0.2, label: "분리된 초기 상태" },
  { max: 0.4, label: "구조 조립" },
  { max: 0.6, label: "내부 시스템 조립" },
  { max: 0.8, label: "외형 조립" },
  { max: 0.95, label: "최종 조립" },
  { max: 1.01, label: "완성" },
] as const;

export const stageAt = (p: number) => {
  const i = STAGES.findIndex((s) => p < s.max);
  return { index: i, label: STAGES[i === -1 ? STAGES.length - 1 : i].label };
};

export interface PartState {
  position: Vec3;
  rotation: Vec3;
  opacity: number;
  /** 0 = fully exploded, 1 = fully assembled (착지 직전 오버슈트로 1을 넘을 수 있음). */
  t: number;
  /** 착지 순간의 찌그러짐·늘어남 (부피 보존에 가깝게). */
  scale: Vec3;
  active: boolean;
}

/**
 * 모션 랩의 원칙 적용:
 *  - Anticipation: 움직이기 직전 반대로 살짝 당김 (cubic-bezier 음수 구간)
 *  - Follow through: 도착 지점을 살짝 넘었다가 돌아옴 (오버슈트)
 *  - Slow in & out: 비선형 가감속
 */
export const easeInOutBack = (x: number, c1 = 0.7) => {
  const c2 = c1 * 1.525;
  return x < 0.5
    ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
    : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2;
};

const dist3 = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Pure function: scroll progress in, transform out. Reverse scroll restores earlier states for free. */
/** 8비트 스프라이트처럼 움직임을 이 단계 수로 끊어서 보여줍니다. */
const FRAME_STEPS = 24;

export function evaluatePart(part: PartSpec, progress: number): PartState {
  const raw = clamp01((progress - part.start) / Math.max(1e-6, part.end - part.start));
  const local = Math.round(raw * FRAME_STEPS) / FRAME_STEPS;
  const stack = part.motion === "stack";
  const t = stack ? power3InOut(local) : easeInOutBack(local);

  const position = lerp3(part.explodedPosition, part.assembledPosition, t);
  let scale: Vec3 = [1, 1, 1];
  if (!stack) {
    // Arcs: 직선 대신 위로 살짝 휘는 포물선 궤적
    position[1] += Math.sin(Math.PI * local) * Math.min(0.6, dist3(part.explodedPosition, part.assembledPosition) * 0.1);
    // Squash & stretch: 착지 직전 구간에서 납작해졌다가 복원
    const bump = local > 0.78 && local < 1 ? Math.sin((Math.PI * (local - 0.78)) / 0.22) : 0;
    scale = [1 + 0.022 * bump, 1 - 0.045 * bump, 1 + 0.022 * bump];
  }
  return {
    position,
    rotation: lerp3(part.explodedRotation, part.assembledRotation, t),
    // 페이드 없이 시작하는 순간 툭 나타납니다(스프라이트 팝인).
    opacity: stack ? (raw > 0 ? 1 : 0) : 1,
    t,
    scale,
    active: progress >= part.start && progress < part.end,
  };
}

/** The component being explained right now; null once the object is complete. */
export function activePart(parts: PartSpec[], progress: number): PartSpec | null {
  const lastEnd = Math.max(...parts.map((p) => p.end));
  if (progress >= lastEnd) return null;
  let current: PartSpec | null = null;
  for (const part of parts) {
    if (progress >= part.start && (!current || part.start >= current.start)) current = part;
  }
  return current ?? [...parts].sort((a, b) => a.start - b.start)[0];
}

/** Reduced motion: snap to the end of each part instead of scrubbing. */
export function quantizeProgress(parts: PartSpec[], progress: number): number {
  const ends = [0, ...parts.map((p) => p.end)].sort((a, b) => a - b);
  let snapped = 0;
  for (const e of ends) if (progress >= e - 0.02) snapped = e;
  return snapped;
}

export function partRadius(part: PartSpec): number {
  const g = part.geo;
  if (!g) return 1;
  switch (g.type) {
    case "plane":
      return Math.max(g.size[0], g.size[1]) / 2;
    case "box":
    case "rbox":
      return Math.max(g.size[0], g.size[2]) / 2;
    case "cyl":
    case "sphere":
    case "torus":
      return g.r;
    case "lathe":
      return Math.max(...g.points.map((p) => p[0]));
    case "extrude":
      return Math.max(...g.outline.map((p) => Math.abs(p[0])));
    case "roof":
      return g.hw;
  }
}
