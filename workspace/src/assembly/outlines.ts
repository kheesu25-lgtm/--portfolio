import type { Pt } from "./types";

// three.js 비의존 2D 윤곽 헬퍼 (데이터 모듈에서 가볍게 import 하기 위함)
/** Superellipse: n = 2 is an ellipse, higher n is squarer. */
export function ellipsePts(rx: number, rz: number, n = 2, seg = 96, cx = 0, cz = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    pts.push([cx + rx * Math.sign(c) * Math.abs(c) ** (2 / n), cz + rz * Math.sign(s) * Math.abs(s) ** (2 / n)]);
  }
  return pts;
}

export function roundRectPts(w: number, d: number, r: number, cx = 0, cz = 0, seg = 8): Pt[] {
  const pts: Pt[] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, d / 2 - r, 0],
    [-w / 2 + r, d / 2 - r, Math.PI / 2],
    [-w / 2 + r, -d / 2 + r, Math.PI],
    [w / 2 - r, -d / 2 + r, Math.PI * 1.5],
  ];
  for (const [x, z, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push([cx + x + r * Math.cos(a), cz + z + r * Math.sin(a)]);
    }
  }
  return pts;
}

/** Annular sector from angle a0 to a1 (radians, around cx,cz). */
export function sectorPts(cx: number, cz: number, rOut: number, rIn: number, a0: number, a1: number, seg = 32): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg;
    pts.push([cx + rOut * Math.cos(a), cz + rOut * Math.sin(a)]);
  }
  for (let i = seg; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / seg;
    pts.push([cx + rIn * Math.cos(a), cz + rIn * Math.sin(a)]);
  }
  return pts;
}


/** 닫힌 Catmull-Rom 스플라인: 몇 개의 조절점으로 부드러운 외곽선(실루엣)을 만듭니다. */
export function splineClosed(ctrl: Pt[], seg = 14): Pt[] {
  const n = ctrl.length;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = ctrl[(i - 1 + n) % n];
    const p1 = ctrl[i];
    const p2 = ctrl[(i + 1) % n];
    const p3 = ctrl[(i + 2) % n];
    for (let s = 0; s < seg; s++) {
      const t = s / seg;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}

export const scalePts = (pts: Pt[], sx: number, sz = sx): Pt[] => pts.map(([x, z]) => [x * sx, z * sz] as Pt);
export const movePts = (pts: Pt[], dx: number, dz: number): Pt[] => pts.map(([x, z]) => [x + dx, z + dz] as Pt);
export function rotatePts(pts: Pt[], ang: number): Pt[] {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return pts.map(([x, z]) => [x * c - z * s, x * s + z * c] as Pt);
}
