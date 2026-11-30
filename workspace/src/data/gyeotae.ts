import type { Project } from "./projects";
import { assemblyStep } from "../assembly/AssemblyEngine";
import type { PartSpec, Vec3 } from "../assembly/types";
import { makeTaxiModel } from "./taxiModel";

const captureSize = { width: 773, height: 1672 };

const parts: [id: string, name: string, description: string, offset: Vec3, rotation: Vec3][] = [
  ["chassis", "차대 · 음성으로 시작", "가족 아바타에게 목적지를 말하면 병원 선택과 택시 안내가 시작됩니다.", [0, -.38, 0], [0, .18, 0]],
  ["wheels", "바퀴 · 목적지와 타는 곳", "등록한 병원과 집 앞 승차 위치를 차례로 확인합니다.", [.1, .05, 1.33], [.18, -.28, -.09]],
  ["body", "차체 · 호출 전 확인", "결제 방법과 나갈 준비, 예상 요금을 확인하고 동의가 있을 때만 모의 호출합니다.", [-1.44, .58, -.36], [0, -.32, .08]],
  ["cabin", "객실 · 배차와 탑승 확인", "차 사진, 차종, 번호와 도착 예정 시간을 보고 탑승 전 차량 번호를 맞춰 봅니다.", [.58, 1.03, -.6], [-.21, .35, .08]],
  ["sign", "표시등 · 병원 도착", "도착 전에 내릴 준비를 안내하고, 도착하면 이동을 마쳤다고 알립니다.", [.9, 1.15, .6], [.28, -.44, 0]],
];

export const gyeotaeProject: Project = {
  id: "gyeotae",
  number: "04",
  title: "곁에 · 말로 부르는 택시",
  accent: "#875600",
  category: "접근성 / AI 이동 지원",
  role: "PM·PO / 기획·진행·발표",
  period: "2026.11 · 해커톤",
  platform: "모바일 웹 MVP",
  summary: "가족 아바타의 음성 안내로 어르신이 집에서 택시를 부르고, 차를 확인해 병원에 도착하기까지 돕는 해커톤 프로토타입.",
  objectLabel: "곁에 택시",
  screenshots: [
    {
      src: "/gyeotae/start.png",
      ...captureSize,
      title: "음성으로 시작",
      alt: "가족 아바타와 눌러서 말하기 버튼이 있는 곁에 시작 화면",
      caption: "앱을 열면 가족 아바타의 질문에 목적지를 말할 수 있습니다.",
    },
    {
      src: "/gyeotae/destination.png",
      ...captureSize,
      title: "병원 선택",
      alt: "대학병원과 동네 내과를 고르거나 다른 병원을 선택할 수 있는 화면",
      caption: "등록된 병원은 큰 버튼으로 고르고, 다른 병원은 이름을 직접 말할 수 있습니다.",
    },
    {
      src: "/gyeotae/confirm.png",
      ...captureSize,
      title: "호출 전 최종 확인",
      alt: "출발지와 도착지, 예상 요금, 결제 방식 및 확인 버튼이 보이는 화면",
      caption: "출발지, 도착지, 예상 요금과 결제 방법을 한 번 더 확인합니다.",
    },
    {
      src: "/gyeotae/dispatch.png",
      ...captureSize,
      title: "배차 차량 확인",
      alt: "예시 차량 이미지와 차종 및 차량 번호를 보여주는 배차 화면",
      caption: "배정된 차량의 모습과 번호를 크게 보여줍니다.",
    },
  ],
  links: [
    { label: "곁에 앱 열기", url: "https://gyeotae-hk06-4n.netlify.app/#S0" },
    { label: "GitHub 저장소", url: "https://github.com/forethinkfi/HK06_4N" },
    { label: "기획 문서", url: "https://github.com/forethinkfi/HK06_4N/blob/main/docs/PRD.md" },
    { label: "유저저니", url: "https://github.com/forethinkfi/HK06_4N/blob/main/docs/USER_JOURNEY.md" },
  ],
  assembly: {
    mode: "hybrid",
    camera: { position: [5.6, 4.1, 8.5], target: [0, 1.2, 0], fov: 32 },
    yaw: 0,
    groundY: 0,
    createMeshes: makeTaxiModel,
    parts: ([0, 1, 2, 3, 4] as const).map((index): PartSpec => {
      const [id, name, description, explodedPosition, explodedRotation] = parts[index];
      return {
        id, name, description, node: id, material: "graphite",
        assembledPosition: [0, 0, 0], assembledRotation: [0, 0, 0],
        explodedPosition, explodedRotation, ...assemblyStep(index),
      };
    }),
    finalState: "택시가 완성됐습니다. 목적지 확인부터 차량 번호 확인과 하차 안내까지, 병원에 가는 한 번의 여정을 따라갑니다.",
  },
  content: {
    overview: {
      purpose: "어르신이 음성으로 목적지를 말하고 간단한 응답만으로 택시 이용 절차를 따라갈 수 있게 합니다.",
      background: "앱 호출에 익숙하지 않은 어르신은 출발지 설정이나 같은 이름의 병원을 선택하는 과정에서 어려움을 겪을 수 있습니다.",
      target: "혼자 병원에 가려는 어르신과 주소·목적지 설정을 준비하는 가족.",
      role: "PM·PO로 프로젝트 범위와 일정을 정하고 해커톤 진행과 발표를 맡았습니다.",
      team: "4N · 권희수(기획·진행), 이도은(UX·UI), 박민영(화면·유저저니), 진영빈(AI·통합)",
      deliverables: ["모바일 웹 시연", "제품 요구사항 문서", "유저저니와 와이어프레임", "음성 안내 대본"],
    },
    problem: {
      existing: "기존 호출 흐름에서는 출발지와 목적지를 직접 검색하고 선택한 뒤 여러 정보를 한 화면에서 확인해야 합니다.",
      context: "등록된 병원에 정기 검진을 받으러 가는 어르신이 집에서 먼저 택시를 부르는 상황.",
      question: "어르신이 한 번에 한 가지 질문에만 답하면서 목적지와 차량을 정확히 확인할 수 있을까?",
      statement: "택시를 부르기 전에는 장소·결제·준비 상태를 하나씩 확인하고, 탑승 전에는 차량이 맞는지 다시 확인할 수 있어야 합니다.",
      verified: ["프로토타입에는 병원 선택부터 모의 배차와 하차 안내까지의 흐름이 있습니다."],
      assumptions: ["익숙한 얼굴과 목소리가 처음 쓰는 화면에 대한 부담을 낮춘다.", "한 문장에 한 동작을 안내하면 다음 행동을 이해하기 쉽다."],
    },
    research: {
      competitors: ["지도·택시 앱의 장소 검색과 호출 흐름", "가족에게 전화해 길과 탑승 위치를 확인하는 방식"],
      userResearch: ["합성 페르소나를 바탕으로 유저저니와 스토리보드를 설계했습니다. 실제 사용성 테스트는 후속 과제입니다."],
      journey: ["외출 준비", "병원 선택", "타는 곳·요금 확인", "배차 대기", "차량 확인", "도착"],
      insights: ["지도와 승차 위치 사진을 함께 보여줍니다.", "응답이 없으면 호출 단계로 넘어가지 않습니다.", "차량 번호와 도착 예정 시간은 음성과 화면에 함께 표시합니다."],
    },
    strategy: {
      goals: ["한 번에 한 가지 질문", "명시적으로 동의한 뒤 호출", "음성 실패 시 큰 선택 버튼"],
      direction: "영상통화처럼 보이는 가족 아바타로 시작하고, 택시를 기다릴 때는 차량 위치와 도착 예정 시간을 중심으로 화면을 바꿉니다.",
      priorities: [
        { name: "음성 안내와 모의 택시 호출", level: "높음" },
        { name: "배차 정보와 탑승 확인", level: "높음" },
        { name: "도보 길 안내", level: "중간" },
      ],
      features: ["가족 아바타와 AI 도우미 표시", "음성 및 큰 확인 버튼", "호출 전 요금·결제 재확인", "차량 정보와 위치 지도"],
    },
    ia: {
      sitemap: [
        { root: "아바타 화면", children: ["목적지 선택", "타는 곳 확인", "결제·준비 확인", "호출 확정"] },
        { root: "이동 화면", children: ["차량 정보", "택시 위치와 도착 예정 시간", "번호 확인", "도착 안내"] },
      ],
      flow: ["음성으로 요청", "병원·타는 곳 확인", "결제·요금 확인", "모의 호출", "차 번호 확인", "내릴 준비"],
    },
    ui: [
      { title: "영상통화형 첫 화면", body: "가족 아바타, AI 도우미 표시, 질문 하나와 큰 말하기 버튼을 배치했습니다." },
      { title: "호출 전 최종 확인", body: "출발지, 도착지, 예상 요금, 결제 방법을 한눈에 보고 음성으로도 확인합니다." },
      { title: "차량 정보 카드와 지도", body: "차 사진·차종·번호를 먼저 크게 보여주고, 대기 화면에서는 지도와 예상 도착 시간에 집중합니다." },
      { title: "음성 실패 시 대체 입력", body: "현재 질문에 맞는 선택 버튼과 다시 듣기 기능을 제공합니다." },
    ],
    result: {
      features: ["음성 중심 모바일 웹 시연", "병원 선택부터 도착까지 이어지는 모의 호출", "차량 정보와 탑승 확인"],
      validation: "해커톤에서 가상의 병원 이동 시나리오를 시연했습니다. 실제 사용자 검증은 후속 단계입니다.",
      limitations: ["택시 호출과 결제는 시연용 모의 흐름입니다.", "시연의 배차 정보와 요금은 가상 값입니다."],
      next: ["어르신 사용성 테스트에서 목적지 확인 성공률과 호출까지 걸린 시간 측정", "실제 호출과 결제 연동 가능성 검토"],
      contribution: "해커톤에서 PM·PO로 MVP 범위와 일정을 조율하고 프로젝트 진행과 발표를 맡았습니다.",
    },
  },
};
