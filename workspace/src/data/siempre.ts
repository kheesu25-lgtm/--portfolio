import type { Project } from "./projects";
import type { PartSpec } from "../assembly/types";
import { assemblyStep } from "../assembly/AssemblyEngine";
import { makeSiempreModel } from "./siempreModel";

const components = [
  { id: "cabinet", name: "몸체", description: "자주색 아치와 받침이 주크박스의 외곽을 만듭니다." },
  { id: "rack", name: "레코드 랙", description: "다섯 색의 레코드를 금색 선반에 나란히 놓았습니다." },
  { id: "controls", name: "선곡 패널", description: "선곡 버튼, 동전 투입구, 스피커 그릴이 정면에 놓입니다." },
  { id: "turntable", name: "턴테이블", description: "레코드와 톤암이 선곡 패널 위에 놓입니다." },
  { id: "dome", name: "유리 돔", description: "반투명 커버와 핑크 네온 아치가 전면을 감쌉니다." },
] as const;

const explodedTransforms: Pick<PartSpec, "explodedPosition" | "explodedRotation">[] = [
  { explodedPosition: [0, -0.28, -0.38], explodedRotation: [0, -0.1, 0] },
  { explodedPosition: [-1.32, 0.36, 0.28], explodedRotation: [0, 0.23, 0.09] },
  { explodedPosition: [1.25, -0.18, 0.55], explodedRotation: [0, -0.22, -0.08] },
  { explodedPosition: [0.24, 0.74, 0.97], explodedRotation: [-0.27, 0.15, 0] },
  { explodedPosition: [0.06, 0.34, 1.35], explodedRotation: [-0.14, 0.23, 0] },
];

export const siempreProject: Project = {
  id: "siempre",
  number: "03",
  accent: "#bc246b",
  title: "Siempre 주크박스",
  category: "3D 오브젝트 / 주크박스",
  role: "3D 오브젝트 포트폴리오 통합",
  period: "—",
  platform: "인터랙티브 3D 뷰어",
  summary: "아치형 몸체부터 핑크 네온까지, 다섯 부품이 순서대로 조립되는 주크박스.",
  objectLabel: "Siempre 주크박스",
  assembly: {
    mode: "hybrid",
    camera: { position: [3.3, 3.65, 9], target: [0, 1.96, 0], fov: 33 },
    yaw: 0,
    groundY: 0,
    createMeshes: makeSiempreModel,
    parts: ([0, 1, 2, 3, 4] as const).map((index): PartSpec => ({
      ...components[index],
      node: components[index].id,
      material: "graphite",
      assembledPosition: [0, 0, 0],
      assembledRotation: [0, 0, 0],
      ...explodedTransforms[index],
      ...assemblyStep(index),
    })),
    finalState: "반투명 유리 돔과 핑크 네온 아치가 주크박스의 조립을 마무리합니다.",
  },
  content: {
    overview: {
      purpose: "주크박스를 다섯 부품으로 나누어 구조와 외형을 살펴봅니다.",
      background: components[0].description,
      target: "포트폴리오 방문객",
      role: "기존 포트폴리오의 스크롤 조립 뷰어에 오브젝트 통합",
      team: "—",
      deliverables: ["주크박스 3D 오브젝트", "스크롤 조립 페이지"],
    },
    problem: {
      existing: "완성 상태에서는 유리 돔 뒤쪽의 부품이 겹쳐 보입니다.",
      context: "레코드 랙, 선곡 패널, 턴테이블이 한 몸체 안에 배치됩니다.",
      question: "완성 전에 내부 부품의 배치를 어떻게 보여줄까?",
      statement: "유리 돔을 씌우기 전에 내부 부품을 순서대로 보여줍니다.",
      verified: [components[1].description],
      assumptions: [],
    },
    research: {
      competitors: [],
      userResearch: [],
      journey: components.map(({ name }) => name),
      insights: components.slice(1, 4).map(({ description }) => description),
    },
    strategy: {
      goals: ["몸체에서 시작", "내부 부품 조립", "유리 돔으로 마감"],
      direction: "정면의 내부 부품부터 외부 커버까지 순서대로 쌓습니다.",
      priorities: [],
      features: ["스크롤 연동 조립", "현재 부품 표시"],
    },
    ia: {
      sitemap: [{ root: "조립 뷰어", children: components.map(({ name }) => name) }],
      flow: components.map(({ name }) => name),
    },
    ui: components.map(({ name, description }) => ({ title: name, body: description })),
    result: {
      features: ["오단계 3D 조립", "완성 오브젝트 미리보기"],
      validation: "스크롤을 위로 되돌리면 앞 단계의 부품 배치를 다시 볼 수 있습니다.",
      limitations: [],
      next: [],
      contribution: "Siempre 주크박스 모델을 기존 포트폴리오의 조립 뷰어에 연결했습니다.",
    },
  },
};
