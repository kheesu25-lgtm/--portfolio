import { assemblyStep } from "../assembly/AssemblyEngine";
import type { AssemblySpec, DetailSpec } from "../assembly/types";
import { roundRectPts } from "../assembly/outlines";

/**
 * 한옥(정면 3칸, 팔작지붕 형태의 곡선 지붕).
 * 기단 → 기둥·마루 → 벽체·창호 → 서까래·지붕틀 → 기와지붕 순서로 조립됩니다.
 * 좌표: x = 정면 방향(3칸), z = 앞뒤(+z 가 정면), y = 위.
 */

const flat: [number, number, number] = [0, 0, 0];
const PILLAR_X = [-1.8, -0.6, 0.6, 1.8];
const PILLAR_Z = [-1.15, 1.15];
const BASE_H = 0.34;
const PILLAR_H = 1.5;
const FLOOR_Y = BASE_H + 0.08; // 기둥 부품의 원점 높이

/** 초석(주춧돌) */
const footings: DetailSpec[] = PILLAR_X.flatMap((x) =>
  PILLAR_Z.map<DetailSpec>((z) => ({
    geo: { type: "cyl", r: 0.16, h: 0.1, seg: 28 }, material: "stone", position: [x, BASE_H + 0.04, z],
  })),
);

/** 기둥 */
const pillars: DetailSpec[] = PILLAR_X.flatMap((x) =>
  PILLAR_Z.map<DetailSpec>((z) => ({
    geo: { type: "cyl", r: 0.085, h: PILLAR_H, seg: 24 }, material: "wood", position: [x, PILLAR_H / 2 - 0.02, z],
  })),
);

/** 정면 한 칸의 격자 창호(한지 + 살대 + 문틀 + 머름) */
function bay(cx: number): DetailSpec[] {
  const z = 1.15;
  const y0 = 0.78;
  const out: DetailSpec[] = [
    { geo: { type: "box", size: [1.04, 1.0, 0.02] }, material: "hanji", position: [cx, y0, z] },
    { geo: { type: "box", size: [1.1, 0.22, 0.07] }, material: "wood", position: [cx, 0.13, z] }, // 머름
    { geo: { type: "box", size: [1.12, 0.06, 0.07] }, material: "wood", position: [cx, y0 + 0.53, z] },
    { geo: { type: "box", size: [1.12, 0.06, 0.07] }, material: "wood", position: [cx, y0 - 0.53 + 0.04, z] },
    { geo: { type: "box", size: [0.06, 1.06, 0.07] }, material: "wood", position: [cx - 0.54, y0, z] },
    { geo: { type: "box", size: [0.06, 1.06, 0.07] }, material: "wood", position: [cx + 0.54, y0, z] },
  ];
  for (const dx of [-0.34, -0.17, 0, 0.17, 0.34]) {
    out.push({ geo: { type: "box", size: [0.022, 1.0, 0.035] }, material: "wood", position: [cx + dx, y0, z + 0.01] });
  }
  for (const dy of [-0.3, -0.1, 0.1, 0.3]) {
    out.push({ geo: { type: "box", size: [1.04, 0.022, 0.035] }, material: "wood", position: [cx, y0 + dy, z + 0.01] });
  }
  return out;
}

/** 지붕 곡면 높이 (geometry.ts 의 roof 와 같은 수식) */
const ROOF = { hw: 2.9, hd: 2.1, rl: 1.2, h: 1.15, up: 0.38, thick: 0.12 };
function roofY(x: number, z: number) {
  const { hw, hd, rl, h, up } = ROOF;
  const t = Math.max(0, Math.min(1, (hd - Math.abs(z)) / hd, (hw - Math.abs(x)) / (hw - rl)));
  return h * Math.pow(t, 1.45) + up * Math.pow((Math.abs(x) / hw) * (Math.abs(z) / hd), 2.2) * Math.pow(1 - t, 2);
}

/** 추녀마루: 용마루 끝에서 네 모서리 처마 끝으로 곡면을 따라 내려가는 능선 */
const hipRidges: DetailSpec[] = [];
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    const N = 11;
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N;
      const x = sx * (ROOF.rl + (ROOF.hw - ROOF.rl) * u);
      const z = sz * ROOF.hd * u;
      const yaw = Math.atan2(-(sz * ROOF.hd), sx * (ROOF.hw - ROOF.rl));
      hipRidges.push({
        geo: { type: "rbox", size: [0.36, 0.1, 0.15], radius: 0.035 },
        material: "graphite",
        position: [x, roofY(x, z) + 0.05, z],
        rotation: [0, yaw, 0],
      });
    }
  }
}

const ROOF_Y0 = FLOOR_Y + PILLAR_H + 0.12; // 지붕 부품 원점 높이
const RAFTER_Y0 = FLOOR_Y + PILLAR_H - 0.1; // 서까래 부품 원점 높이
const RAFTER_ANGLE = 0.46;

/** 서까래: 처마 끝에서 올라가다가 지붕 아랫면(두께 + 여유)에 닿기 직전에서 멈춥니다. 지붕을 뚫지 않습니다. */
const rafters: DetailSpec[] = [];
for (let x = -2.4; x <= 2.401; x += 0.3) {
  for (const sz of [-1, 1]) {
    // 지붕 부품 좌표계에서 처마 쪽 끝점과 올라가는 방향
    const bz = 2.0;
    const by = -0.27;
    let len = 0;
    for (let l = 0.05; l <= 2.6; l += 0.05) {
      const z = bz - l * Math.cos(RAFTER_ANGLE);
      const y = by + l * Math.sin(RAFTER_ANGLE);
      if (z < 0.02) break;
      const under = roofY(x, sz * z) - ROOF.thick - 0.07;
      if (y > under) break;
      len = l;
    }
    if (len < 0.3) continue;
    const mid = len / 2;
    const zc = bz - mid * Math.cos(RAFTER_ANGLE);
    const yc = by + mid * Math.sin(RAFTER_ANGLE);
    rafters.push({
      geo: { type: "box", size: [0.06, 0.06, len] },
      material: "wood",
      position: [x, yc + (ROOF_Y0 - RAFTER_Y0), sz * zc],
      rotation: [sz * RAFTER_ANGLE, 0, 0],
    });
  }
}

/** 막새(처마 끝 둥근 기와 마구리): 지붕 가장자리를 따라 곡면 높이에 맞춰 배치 */
const eaveTiles: DetailSpec[] = [];
for (let x = -2.75; x <= 2.76; x += 0.35) {
  for (const sz of [-1, 1]) {
    eaveTiles.push({ geo: { type: "cyl", r: 0.1, h: 0.05, seg: 16 }, material: "plaster", position: [x, roofY(x, sz * ROOF.hd) - 0.06, sz * (ROOF.hd + 0.01)], rotation: [Math.PI / 2, 0, 0] });
  }
}
for (let z = -1.85; z <= 1.86; z += 0.35) {
  for (const sx of [-1, 1]) {
    eaveTiles.push({ geo: { type: "cyl", r: 0.1, h: 0.05, seg: 16 }, material: "plaster", position: [sx * (ROOF.hw + 0.01), roofY(sx * ROOF.hw, z) - 0.06, z], rotation: [0, 0, Math.PI / 2] });
  }
}

/** 장독 2개: 기단 앞쪽 왼편 (회전체 + 뚜껑) */
const POT = [[0.001, 0], [0.16, 0], [0.23, 0.12], [0.26, 0.26], [0.21, 0.4], [0.14, 0.46], [0.15, 0.5], [0.001, 0.5]] as [number, number][];
const pots: DetailSpec[] = [[-2.2, 1.25, 1], [-2.22, 1.68, 0.8]].flatMap(([x, z, k]) => [
  { geo: { type: "lathe", points: POT.map(([r, y]) => [r * k, y * k] as [number, number]), seg: 28 }, material: "wood", position: [x, BASE_H, z] } as DetailSpec,
  { geo: { type: "cyl", r: 0.17 * k, h: 0.05, seg: 20 }, material: "stone", position: [x, BASE_H + 0.52 * k, z] } as DetailSpec,
]);

/** 앞마루(툇마루): 판재 + 널 이음선 */
const porch: DetailSpec[] = [
  { geo: { type: "box", size: [3.9, 0.08, 0.62] }, material: "wood", position: [0, 0, 1.56] },
  ...[1, 2, 3, 4].map<DetailSpec>((i) => ({ geo: { type: "box", size: [3.9, 0.012, 0.014] }, material: "graphite", position: [0, 0.044, 1.25 + i * 0.12] })),
];

export const architectureAssembly: AssemblySpec = {
  mode: "hybrid",
  camera: { position: [0, 6.21, 22.57], target: [0, 1.7, 0], fov: 30 },
  yaw: -0.55,
  groundY: -0.02,
  finalState: "완성된 한옥 — 기단, 기둥, 벽체와 창호, 서까래, 기와지붕이 하나의 볼륨으로 읽힙니다.",
  parts: [
    {
      id: "base",
      node: "Gidan_Base",
      name: "기단과 초석",
      description: "돌로 쌓은 기단이 집을 땅에서 띄우고, 초석이 기둥의 자리를 먼저 정합니다. 모든 구조는 이 위에서 시작됩니다.",
      geo: { type: "extrude", outline: roundRectPts(5.0, 3.6, 0.06, 0, 0, 6), depth: BASE_H - 0.04, bevel: 0.02 },
      material: "stone",
      details: [
        { geo: { type: "extrude", outline: roundRectPts(1.8, 0.55, 0.03, 0, 2.05, 4), depth: 0.12, bevel: 0.015 }, material: "stone", position: [0, 0, 0] }, // 댓돌
        ...footings,
        ...pots,
      ],
      assembledPosition: [0, 0, 0],
      explodedPosition: [0, -0.55, 0.25],
      assembledRotation: flat,
      explodedRotation: flat,
      ...assemblyStep(0),
    },
    {
      id: "pillars",
      node: "Pillars_Floor",
      name: "기둥과 마루",
      description: "정면 세 칸을 만드는 여덟 개의 기둥과 마루. 기둥 간격이 곧 방과 창의 크기를 결정합니다.",
      geo: { type: "box", size: [4.0, 0.08, 2.5] },
      material: "wood",
      details: [...pillars, ...porch],
      assembledPosition: [0, FLOOR_Y, 0],
      explodedPosition: [0, FLOOR_Y + 0.55, 0],
      assembledRotation: flat,
      explodedRotation: [0, 0.35, 0],
      ...assemblyStep(1),
    },
    {
      id: "walls",
      node: "Walls_Windows",
      name: "벽체와 창호",
      description: "회벽과 한지를 바른 격자 창호가 안과 밖을 나눕니다. 한지는 빛을 걸러 실내에 부드러운 밝기를 줍니다.",
      material: "plaster",
      details: [
        { geo: { type: "box", size: [3.6, 1.3, 0.1] }, material: "plaster", position: [0, 0.67, -1.15] },
        { geo: { type: "box", size: [0.1, 1.3, 2.3] }, material: "plaster", position: [-1.8, 0.67, 0] },
        { geo: { type: "box", size: [0.1, 1.3, 2.3] }, material: "plaster", position: [1.8, 0.67, 0] },
        ...bay(-1.2),
        ...bay(0),
        ...bay(1.2),
        // 가운데 칸 문고리, 오른쪽 굴뚝(돌 몸통 + 지붕돌)
        { geo: { type: "cyl", r: 0.035, h: 0.04, seg: 12 }, material: "graphite", position: [-0.07, 0.78, 1.2], rotation: [Math.PI / 2, 0, 0] },
        { geo: { type: "cyl", r: 0.035, h: 0.04, seg: 12 }, material: "graphite", position: [0.07, 0.78, 1.2], rotation: [Math.PI / 2, 0, 0] },
        { geo: { type: "rbox", size: [0.34, 1.35, 0.34], radius: 0.035 }, material: "stone", position: [2.12, 0.68, -0.65] },
        { geo: { type: "rbox", size: [0.46, 0.1, 0.46], radius: 0.035 }, material: "graphite", position: [2.12, 1.4, -0.65] },
      ],
      assembledPosition: [0, FLOOR_Y, 0],
      explodedPosition: [0, FLOOR_Y + 1.3, 2.2],
      assembledRotation: flat,
      explodedRotation: [-0.25, 0.4, 0],
      ...assemblyStep(2),
    },
    {
      id: "rafters",
      node: "Rafters",
      name: "도리와 서까래",
      description: "기둥 위에 도리와 보를 얹고 서까래를 걸어 지붕의 곡선이 놓일 뼈대를 만듭니다.",
      material: "wood",
      details: [
        { geo: { type: "box", size: [4.5, 0.14, 0.14] }, material: "wood", position: [0, 0, 1.15] },
        { geo: { type: "box", size: [4.5, 0.14, 0.14] }, material: "wood", position: [0, 0, -1.15] },
        { geo: { type: "box", size: [2.2, 0.14, 0.14] }, material: "wood", position: [0, 0.97, 0] }, // 종도리
        ...[-1.8, 0, 1.8].map<DetailSpec>((x) => ({ geo: { type: "box", size: [0.14, 0.14, 2.6] }, material: "wood", position: [x, 0.02, 0] })),
        ...rafters,
      ],
      assembledPosition: [0, FLOOR_Y + PILLAR_H - 0.1, 0],
      explodedPosition: [0, FLOOR_Y + PILLAR_H + 1.5, 0],
      assembledRotation: flat,
      explodedRotation: [0, -0.3, 0],
      ...assemblyStep(3),
    },
    {
      id: "roof",
      node: "Tile_Roof",
      name: "기와지붕",
      description: "처마 끝이 살짝 들리는 곡선의 기와지붕. 완만한 처마와 가파른 용마루 쪽 경사가 한옥의 인상을 결정합니다.",
      geo: { type: "roof", ...ROOF },
      material: "tile",
      details: [
        { geo: { type: "rbox", size: [2.4, 0.16, 0.22], radius: 0.05 }, material: "graphite", position: [0, ROOF.h + 0.05, 0] }, // 용마루
        { geo: { type: "rbox", size: [0.22, 0.32, 0.26], radius: 0.05 }, material: "graphite", position: [-ROOF.rl, ROOF.h + 0.12, 0] }, // 취두
        { geo: { type: "rbox", size: [0.22, 0.32, 0.26], radius: 0.05 }, material: "graphite", position: [ROOF.rl, ROOF.h + 0.12, 0] },
        ...hipRidges,
        ...eaveTiles,
      ],
      assembledPosition: [0, FLOOR_Y + PILLAR_H + 0.12, 0],
      explodedPosition: [0, FLOOR_Y + PILLAR_H + 3.0, 0],
      assembledRotation: flat,
      explodedRotation: [-0.15, 0.5, 0],
      ...assemblyStep(4),
    },
  ],
};
