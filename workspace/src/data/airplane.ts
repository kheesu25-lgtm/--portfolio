import { assemblyStep } from "../assembly/AssemblyEngine";
import type { AssemblySpec, DetailSpec, Pt } from "../assembly/types";

/**
 * 트리피 프로젝트의 오브젝트: 쌍발 협동체 여객기(A320/737 계열의 표준 3면도 비율).
 * 좌표: 기수 = +x, 날개 = ±z, 위 = +y. 길이 약 7.4, 날개폭 약 7.2.
 * 각 부품은 트리피의 기능 모듈과 대응합니다.
 */

const flat: [number, number, number] = [0, 0, 0];
const L = 3.7; // 동체 반길이
const R = 0.37; // 동체 반지름

/** 동체 단면: 꼬리 원뿔 → 원통 → 둥근 기수. (반지름, 축 방향 위치) */
function fuselageProfile(): [number, number][] {
  const pts: [number, number][] = [];
  // 꼬리: 위로 살짝 들리는 원뿔
  for (let i = 0; i <= 10; i++) {
    const u = i / 10; // 0 = 꼬리 끝, 1 = 원통 시작
    const y = -L + u * (L - 1.9);
    const r = 0.05 + (R - 0.05) * Math.pow(Math.sin((u * Math.PI) / 2), 0.9);
    pts.push([r, y]);
  }
  pts.push([R, 1.9], [R, 2.2]);
  // 기수: 타원 곡선
  for (let i = 1; i <= 10; i++) {
    const u = i / 10;
    pts.push([Math.max(0.001, R * Math.sqrt(1 - u * u)), 2.2 + u * (L - 2.2)]);
  }
  return pts;
}

/** 후퇴익 평면형(오른쪽, z>0). 왼쪽은 z 를 뒤집어 사용. */
const wingOutline: Pt[] = [
  [1.25, 0.25],
  [-0.2, 3.62],
  [-0.78, 3.62],
  [-0.7, 1.5],
  [-1.2, 0.25],
];
const mirror = (o: Pt[]): Pt[] => o.map(([x, z]) => [x, -z] as Pt).reverse();

/** 오른쪽 날개 뒷전의 플랩(안쪽)·에일러론(바깥쪽) 줄 */
const FLAP_STRIPS: Pt[][] = [
  [[-0.56, 0.55], [-0.72, 1.4], [-0.82, 1.4], [-0.66, 0.55]],
  [[-0.62, 1.75], [-0.76, 3.4], [-0.86, 3.4], [-0.72, 1.75]],
];

const hTailOutline: Pt[] = [
  [-2.75, 0.15],
  [-3.55, 1.45],
  [-3.9, 1.45],
  [-3.7, 0.15],
];

/** 객실 창문 */
const windows: DetailSpec[] = [];
for (let x = -1.55; x <= 1.85; x += 0.17) {
  for (const sz of [-1, 1]) {
    windows.push({
      geo: { type: "rbox", size: [0.075, 0.1, 0.02], radius: 0.02 },
      material: "darkglass",
      position: [x, 0.1, sz * (R + 0.002)],
    });
  }
}

/** 엔진 나셀 (축 방향 = x) */
function engine(sz: 1 | -1): DetailSpec[] {
  const x = 0.55;
  const y = -0.46;
  const z = sz * 1.3;
  return [
    {
      geo: {
        type: "lathe",
        seg: 40,
        points: [
          [0.1, -0.55], [0.17, -0.57], [0.225, -0.4], [0.25, 0.05], [0.245, 0.42], [0.22, 0.56],
          [0.185, 0.52], [0.17, 0.3], [0.17, -0.2], [0.11, -0.4],
        ],
      },
      material: "silver",
      position: [x, y, z],
      rotation: [0, 0, -Math.PI / 2],
    },
    { geo: { type: "cyl", r: 0.165, h: 0.03, seg: 32 }, material: "graphite", position: [x + 0.3, y, z], rotation: [0, 0, Math.PI / 2] },
    { geo: { type: "sphere", r: 0.06 }, material: "chrome", position: [x + 0.32, y, z] },
    { geo: { type: "torus", r: 0.2, tube: 0.03, seg: 40 }, material: "chrome", position: [x + 0.55, y, z], rotation: [0, Math.PI / 2, 0] },
    { geo: { type: "rbox", size: [0.55, 0.3, 0.07], radius: 0.03 }, material: "paint", position: [x + 0.05, y + 0.27, z] },
  ];
}

export const airplaneAssembly: AssemblySpec = {
  mode: "hybrid",
  camera: { position: [6.48, 8.58, 19.48], target: [-0.9, 1.3, 0], fov: 30 },
  yaw: 0.28,
  groundY: -2.1,
  finalState: "완성된 비행기 — 대화 엔진을 중심으로 비교, AI, 일정, 화면이 하나의 여행 서비스로 날아오릅니다.",
  parts: [
    {
      id: "fuselage",
      node: "Fuselage",
      name: "동체 · 대화 엔진",
      description: "모든 것을 싣는 동체. 여행지, 날짜, 인원, 예산을 대화로 정리하는 트리피의 중심 구조입니다.",
      material: "paint",
      details: [
        { geo: { type: "lathe", points: fuselageProfile(), seg: 56 }, material: "paint", position: [0, 0, 0], rotation: [0, 0, -Math.PI / 2] },
        // 배 아래 날개-동체 페어링(곡면 덩어리)과 기수 레이돔
        { geo: { type: "lathe", points: [[0.001, -1.3], [0.2, -1.0], [0.3, -0.5], [0.3, 0.5], [0.2, 1.0], [0.001, 1.3]], seg: 32 }, material: "paint", position: [0.15, -0.3, 0], rotation: [0, 0, -Math.PI / 2] },
        { geo: { type: "sphere", r: 0.14 }, material: "silver", position: [3.6, 0, 0] },
      ],
      assembledPosition: [0, 0, 0],
      explodedPosition: [0, -0.7, 0],
      assembledRotation: flat,
      explodedRotation: [0, 0.3, 0],
      ...assemblyStep(0),
    },
    {
      id: "wings",
      node: "Wings",
      name: "주익 · 항공·숙소 비교",
      description: "양쪽으로 뻗은 날개처럼, 항공권·숙소·기차 검색 조건을 나란히 비교해 주는 Trip.com 검색 폼입니다.",
      material: "silver",
      details: [
        { geo: { type: "extrude", outline: wingOutline, depth: 0.05, bevel: 0.012 }, material: "paint", position: [0, -0.2, 0], rotation: [-0.07, 0, 0] },
        // 뒷전 플랩·에일러론 줄 (날개 면 위에 얇게)
        { geo: { type: "extrude", outline: FLAP_STRIPS[0], depth: 0.08 }, material: "livery", position: [0, -0.195, 0], rotation: [-0.07, 0, 0] },
        { geo: { type: "extrude", outline: FLAP_STRIPS[1], depth: 0.08 }, material: "livery", position: [0, -0.195, 0], rotation: [-0.07, 0, 0] },
        { geo: { type: "extrude", outline: mirror(wingOutline), depth: 0.05, bevel: 0.012 }, material: "paint", position: [0, -0.2, 0], rotation: [0.07, 0, 0] },
        { geo: { type: "extrude", outline: mirror(FLAP_STRIPS[0]), depth: 0.08 }, material: "livery", position: [0, -0.195, 0], rotation: [0.07, 0, 0] },
        { geo: { type: "extrude", outline: mirror(FLAP_STRIPS[1]), depth: 0.08 }, material: "livery", position: [0, -0.195, 0], rotation: [0.07, 0, 0] },
        // 윙렛(날개 끝 수직 팬스)
        { geo: { type: "extrude", outline: [[-0.25, 0], [-0.78, 0], [-0.98, 0.5], [-0.76, 0.5]], depth: 0.035, bevel: 0.008 }, material: "livery", position: [0, 0.04, 3.6], rotation: [-Math.PI / 2, 0, 0] },
        { geo: { type: "extrude", outline: [[-0.25, 0], [-0.78, 0], [-0.98, 0.5], [-0.76, 0.5]], depth: 0.035, bevel: 0.008 }, material: "livery", position: [0, 0.04, -3.6], rotation: [-Math.PI / 2, 0, 0] },
      ],
      assembledPosition: [0, 0, 0],
      explodedPosition: [0, 1.9, 0],
      assembledRotation: flat,
      explodedRotation: [0, 0.55, 0],
      ...assemblyStep(1),
    },
    {
      id: "engines",
      node: "Engines",
      name: "엔진 · AI 연결",
      description: "날개 아래의 두 엔진. 서버에서 키를 관리하는 Groq 기반 AI가 대화를 이해하고 답을 만들어 냅니다.",
      material: "silver",
      details: [...engine(1), ...engine(-1)],
      assembledPosition: [0, 0, 0],
      explodedPosition: [0.6, -1.4, 0],
      assembledRotation: flat,
      explodedRotation: [0, -0.4, 0],
      ...assemblyStep(2),
    },
    {
      id: "tail",
      node: "Tail",
      name: "꼬리날개 · 일정 편집",
      description: "방향과 균형을 잡는 꼬리날개. 일차별 일정을 추가·수정·삭제하고 TXT로 내보내며 계획의 균형을 맞춥니다.",
      material: "paint",
      details: [
        {
          geo: {
            type: "extrude",
            outline: [[-2.25, 0.2], [-3.2, 1.6], [-3.7, 1.6], [-3.5, 0.2]],
            depth: 0.05,
            bevel: 0.01,
          },
          material: "livery",
          position: [0, 0.05, 0.025],
          rotation: [-Math.PI / 2, 0, 0],
        },
        // 수직 꼬리: 방향타 경계선 + 양면 흰 로고 원
        { geo: { type: "extrude", outline: [[-3.38, 0.25], [-3.46, 0.25], [-3.66, 1.58], [-3.58, 1.58]], depth: 0.06 }, material: "paint", position: [0, 0.05, 0.03], rotation: [-Math.PI / 2, 0, 0] },
        { geo: { type: "cyl", r: 0.2, h: 0.02, seg: 32 }, material: "toyWhite", position: [-3.0, 1.0, 0.04], rotation: [Math.PI / 2, 0, 0] },
        { geo: { type: "cyl", r: 0.2, h: 0.02, seg: 32 }, material: "toyWhite", position: [-3.0, 1.0, -0.04], rotation: [Math.PI / 2, 0, 0] },
        { geo: { type: "extrude", outline: hTailOutline, depth: 0.04, bevel: 0.01 }, material: "paint", position: [0, 0.12, 0], rotation: [-0.09, 0, 0] },
        { geo: { type: "extrude", outline: mirror(hTailOutline), depth: 0.04, bevel: 0.01 }, material: "paint", position: [0, 0.12, 0], rotation: [0.09, 0, 0] },
      ],
      assembledPosition: [0, 0, 0],
      explodedPosition: [-1.3, 1.3, 0],
      assembledRotation: flat,
      explodedRotation: [0, 0, 0.35],
      ...assemblyStep(3),
    },
    {
      id: "cabin",
      node: "Cabin_Windows",
      name: "창문과 조종석 · 화면",
      description: "승객과 조종사가 바깥을 보는 창. 사용자가 실제로 보고 만지는 모바일 반응형 화면과 일정 보드입니다.",
      material: "darkglass",
      details: [
        ...windows,
        // 조종석 창
        { geo: { type: "rbox", size: [0.22, 0.075, 0.08], radius: 0.02 }, material: "darkglass", position: [2.62, 0.2, 0.24] },
        { geo: { type: "rbox", size: [0.22, 0.075, 0.08], radius: 0.02 }, material: "darkglass", position: [2.62, 0.2, -0.24] },
        { geo: { type: "rbox", size: [0.2, 0.06, 0.12], radius: 0.02 }, material: "darkglass", position: [2.72, 0.27, 0] },
        // 선체 라인(포인트 색 띠)
        { geo: { type: "rbox", size: [4.6, 0.065, 0.014], radius: 0.005 }, material: "livery", position: [0.1, -0.07, R + 0.001] },
        { geo: { type: "rbox", size: [4.6, 0.065, 0.014], radius: 0.005 }, material: "livery", position: [0.1, -0.07, -R - 0.001] },
      ],
      assembledPosition: [0, 0, 0],
      explodedPosition: [0, 2.0, 0.8],
      assembledRotation: flat,
      explodedRotation: [0.45, 0.3, 0],
      ...assemblyStep(4),
    },
  ],
};
