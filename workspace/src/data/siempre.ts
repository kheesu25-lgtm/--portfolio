import type { Project } from "./projects";
import type { PartSpec } from "../assembly/types";
import { assemblyStep } from "../assembly/AssemblyEngine";
import { makeSiempreModel } from "./siempreModel";

const captureSize = { width: 1440, height: 1000 };

const components = [
  { id: "cabinet", name: "몸체 · 하나의 작업 공간", description: "여러 AI에 흩어진 구독과 작업을 한곳에 모읍니다." },
  { id: "rack", name: "레코드 랙 · AI 고르기", description: "작업에 쓸 AI와 사용량을 레코드처럼 골라 담습니다." },
  { id: "controls", name: "선곡 패널 · 플랜과 크레딧", description: "고른 플랜의 금액, 사용량과 크레딧을 확인합니다." },
  { id: "turntable", name: "턴테이블 · 자동 라우팅", description: "작업 요청에 맞춰 선택된 모델이 한 대화에서 이어서 답합니다." },
  { id: "dome", name: "유리 돔 · 이용 내역", description: "응답 모델과 크레딧 사용 내역을 확인할 수 있게 보여줍니다." },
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
  title: "Siempre · AI 통합 구독",
  category: "AI / 구독 서비스",
  role: "서비스 흐름 · 구독·대화·크레딧 화면 및 API",
  period: "2026.11 · MVP",
  platform: "웹 서비스 프로토타입",
  summary: "쓸 AI와 사용량을 골라 담으면, 한 대화에서 요청에 맞는 모델이 선택되는 AI 통합 구독 서비스.",
  objectLabel: "Siempre 주크박스",
  links: [
    { label: "Siempre 열기", url: "https://startling-bavarois-ac36bd.netlify.app/" },
    { label: "공개 프로토타입", url: "https://startling-bavarois-ac36bd.netlify.app/siempre-figma-prototype" },
    { label: "GitHub 저장소", url: "https://github.com/gudals4360/Siempre" },
    { label: "제품 요구사항", url: "https://github.com/gudals4360/Siempre/blob/main/docs/PRD.md" },
  ],
  screenshots: [
    {
      src: "/siempre/landing.png", ...captureSize,
      title: "서비스 랜딩",
      alt: "서비스 소개와 여러 AI가 등장하는 대화 예시",
      caption: "대본, 음성, 썸네일 요청이 한 대화에 이어지는 사용 장면을 소개합니다.",
    },
    {
      src: "/siempre/plans.png", ...captureSize,
      title: "AI 구독 구성",
      alt: "AI별 이용 플랜과 월 구독료 합계를 보여주는 장바구니",
      caption: "AI별 플랜을 비교하고, 선택한 구성의 합계와 할인 내역을 확인합니다.",
    },
    {
      src: "/siempre/conversation.png", ...captureSize,
      title: "대화와 모델 선택",
      alt: "Siempre 공개 프로토타입의 대화 화면",
      caption: "예시 대본을 요청한 뒤 Claude가 선택된 이유와 5크레딧 차감 내역을 확인합니다.",
    },
    {
      src: "/siempre/credits.png", ...captureSize,
      title: "크레딧 확인",
      alt: "이번 주 크레딧과 사용 내역을 보여주는 화면",
      caption: "대본 요청에 사용한 5크레딧이 주간 잔액과 최근 이용 기록에 반영됩니다.",
    },
  ],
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
    finalState: "레코드를 고르고 재생하듯, 필요한 AI를 구독에 담아 한 대화에서 이어서 씁니다.",
  },
  content: {
    overview: {
      purpose: "필요한 AI와 사용량을 골라 하나의 구독으로 구성하고, 대화창에서 글쓰기·번역·이미지 작업을 이어가도록 설계했습니다.",
      background: "여러 AI를 각각 구독하면 비용이 흩어지고, 작업을 옮길 때마다 이전 맥락을 다시 입력하게 됩니다.",
      target: "대본·번역·썸네일처럼 여러 AI 작업을 이어서 하는 1인 크리에이터와 마케터, 프리랜서.",
      role: "홈페이지의 전체 흐름과 구독·결제, 대화, 크레딧의 화면 및 API를 담당했습니다.",
      team: "권희수(서비스 흐름·구독·대화·크레딧), 김형민(회원가입·로그인)",
      deliverables: ["서비스 랜딩", "AI 구독 장바구니와 데모 결제 흐름", "대화·라우팅 및 크레딧 화면"],
    },
    problem: {
      existing: "AI마다 따로 결제하고, 글과 이미지 작업을 오가면서 앞서 정한 조건을 복사해 옮깁니다.",
      context: "한 편의 영상에 들어갈 대본, 번역, 썸네일을 제작하는 1인 크리에이터 시나리오.",
      question: "여러 AI를 한곳에서 골라 쓰면서도 어떤 모델이 답하고 얼마가 차감되는지 미리 알 수 있을까?",
      statement: "구독 단계의 모델 선택과 대화 단계의 작업 요청을 연결하고, 모델·크레딧 정보를 작업 흐름 안에서 보여줍니다.",
      verified: ["배포 페이지에서 서비스 소개와 대화 예시, AI별 플랜 비교를 확인할 수 있습니다."],
      assumptions: ["자동 선택 이유를 보여주면 모델을 직접 고르는 부담이 줄어듭니다.", "예상 차감량을 먼저 보여주면 작업을 다시 요청할 때의 비용을 판단하기 쉬워집니다."],
    },
    research: {
      competitors: ["AI 공급사별 개별 구독", "작업별 AI 도구를 따로 사용하는 방식"],
      userResearch: ["공개 멀티 AI 사용 사례를 참고해 일곱 가상 페르소나를 구성했습니다. 사용자 인터뷰와 베타 검증은 기획서의 후속 단계입니다."],
      journey: ["필요한 AI 고르기", "플랜별 가격·사용량 비교", "구독 시작", "요청 입력", "선택된 모델과 차감량 확인", "남은 크레딧 확인"],
      insights: ["작업을 바꿀 때 이전 결과물의 맥락을 유지합니다.", "모델을 자동으로 선택한 이유와 크레딧 차감을 설명합니다.", "한 곳에서 여러 AI의 플랜과 사용량을 비교합니다."],
    },
    strategy: {
      goals: ["내게 필요한 AI만 구성", "대화 맥락 유지", "크레딧 비용을 요청 전에 확인"],
      direction: "구독 화면에서는 AI별 플랜과 합계를 비교합니다. 대화 화면에서는 요청에 맞는 모델을 고르고, 어떤 모델이 응답했는지와 차감량을 보여주도록 설계했습니다.",
      priorities: [
        { name: "AI별 플랜 선택과 장바구니", level: "높음" },
        { name: "한 대화창의 모델 라우팅", level: "높음" },
        { name: "AI별 주간 크레딧과 이용 기록", level: "높음" },
      ],
      features: ["모델별 요금과 사용량 비교", "자동 라우팅과 수동 모델 선택", "AI별 크레딧 잔액"],
    },
    ia: {
      sitemap: [
        { root: "구독", children: ["AI 비교", "플랜 선택", "장바구니", "데모 결제"] },
        { root: "작업 공간", children: ["대화", "모델 선택", "크레딧 확인"] },
      ],
      flow: ["AI 담기", "구성과 월 금액 확인", "로그인 및 구독 시작", "대화에서 요청", "선택 모델·차감 확인", "크레딧 확인"],
    },
    ui: [
      { title: "랜딩의 대화 예시", body: "한 채팅에서 글쓰기와 이미지 요청에 서로 다른 AI가 배정되는 사용 장면을 보여줍니다." },
      { title: "AI별 플랜 비교", body: "모델 카드마다 가격과 제공 사용량을 나란히 표시하고, 선택한 항목은 장바구니에 모읍니다." },
      { title: "모델 정보와 크레딧", body: "PRD는 입력 전에 예상 모델과 차감량을, 답변 뒤에는 사용한 모델과 선택 이유를 보여주도록 정의합니다." },
    ],
    result: {
      features: ["서비스 소개 및 AI별 플랜 선택 화면", "저장소의 구독·데모 결제, 대화 라우팅, 크레딧 구성"],
      validation: "배포본에서 서비스 소개와 구독 구성, 대화, 크레딧 시연을 확인했습니다. 기획서의 베타 지표는 검증 목표입니다.",
      limitations: ["공개판은 모의 결제와 시연용 크레딧을 사용합니다.", "공개 프로토타입은 통합 잔액과 음성 예시를 보여줍니다. 현재 PRD는 AI별 크레딧 정책을 설명하고 음성 생성을 출시 예정으로 표시합니다."],
      next: ["크리에이터가 작업 간 맥락을 유지할 수 있는지 사용성 테스트", "다시 받기 비율과 예상 차감량 이해도 검증"],
      contribution: "구독에서 대화와 크레딧 확인까지의 흐름을 설계하고, 해당 화면과 서버 API를 담당했습니다.",
    },
  },
};

