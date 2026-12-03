import type { AssemblySpec } from "../assembly/types";
import { architectureAssembly } from "./architecture";
import { airplaneAssembly } from "./airplane";
import { siempreProject } from "./siempre";
import { gyeotaeProject } from "./gyeotae";
import { specTerminalProject } from "./specTerminalProject";

export interface ProjectContent {
  overview: { purpose: string; background: string; target: string; role: string; team: string; deliverables: string[] };
  problem: { existing: string; context: string; question: string; statement: string; verified: string[]; assumptions: string[] };
  research: { competitors: string[]; userResearch: string[]; journey: string[]; insights: string[] };
  strategy: { goals: string[]; direction: string; priorities: { name: string; level: "높음" | "중간" | "낮음" }[]; features: string[] };
  ia: { sitemap: { root: string; children: string[] }[]; flow: string[] };
  ui: { title: string; body: string }[];
  result: { features: string[]; validation: string; limitations: string[]; next: string[]; contribution: string };
}

export interface ProjectScreen {
  src: string;
  title: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface Project {
  id: string;
  number: string;
  title: string;
  accent: string;
  category: string;
  role: string;
  period: string;
  platform: string;
  summary: string;
  objectLabel: string;
  links?: { label: string; url: string }[];
  screenshots?: ProjectScreen[];
  designSystem?: {
    source: string;
    colors: { name: string; value: string; use: string }[];
    colorCombinations: Pick<ProjectScreen, "src" | "alt" | "width" | "height">[];
    typefaces: { name: string; className: string; sample: string; use: string }[];
  };
  assembly: AssemblySpec;
  content: ProjectContent;
}

// 참고: 제목·기간·본문은 모두 예시(placeholder)입니다. 실제 프로젝트 내용으로 교체하세요.
export const projects: Project[] = [
  {
    id: "architecture-study",
    number: "01",
    accent: "#805337",
    title: "한옥, 짓는 순서로 읽다",
    category: "건축 / 전통 한옥",
    role: "공간·인터페이스 디자이너",
    period: "2025 · 6주",
    platform: "인터랙티브 공간 뷰어",
    summary: "기단에서 기와지붕까지, 한옥이 지어지는 순서를 따라가며 구조와 설계 결정을 이해하게 만든 프로젝트.",
    objectLabel: "한옥",
    assembly: architectureAssembly,
    content: {
      overview: {
        purpose: "전통 가옥의 구조를 짓는 순서대로 보여주어 설계 결정을 누구나 이해하게 합니다.",
        background: "한옥은 부재 하나하나가 맞물려 지어지지만, 완성된 사진과 도면만으로는 그 순서와 이유가 보이지 않습니다.",
        target: "한옥에 관심 있는 일반 방문객, 건축·디자인 전공 학생, 전시 기획자.",
        role: "정보 구조 설계, 인터랙션 디자인, 인터페이스 디자인, 3D 뷰어 기획.",
        team: "디자이너 2 · 건축가 1 · 개발자 1",
        deliverables: ["인터랙티브 뷰어 프로토타입", "부재 분류 체계", "전시용 인터페이스 키트"],
      },
      problem: {
        existing: "완성된 한옥 사진은 기단·기둥·지붕이 왜 그 순서로 놓이는지 알려주지 않습니다.",
        context: "전시관과 웹에서 짧은 시간 안에 구조를 설명해야 하는 상황.",
        question: "방문객이 짓는 순서를 따라가며 구조를 이해하게 하려면 어떻게 해야 할까?",
        statement: "비전문가는 완성된 건물만 보고는 구조를 이해하기 어려우므로, 부재가 쌓이는 순서를 단계별로 보여줄 필요가 있다.",
        verified: ["전시 관람객 대부분이 지붕과 기둥의 관계를 설명하지 못했다 (예시)", "도면보다 입체 모형에서 질문이 늘었다 (예시)"],
        assumptions: ["조립 순서를 보여주면 구조 이해도가 높아진다", "곡선 지붕은 사진보다 움직이는 모형에서 더 잘 읽힌다"],
      },
      research: {
        competitors: ["전통 건축 해설 영상", "BIM 뷰어", "박물관 3D 전시 콘텐츠"],
        userResearch: ["방문객 인터뷰 8건", "전시장 동선 관찰", "부재 명칭 이해도 조사"],
        journey: ["외관 감상", "구조 궁금증", "부재 이름 탐색", "순서 이해", "다시 감상"],
        insights: ["이름보다 위치 관계가 먼저 이해되어야 한다", "한 번에 한 부재만 강조해야 덜 헷갈린다", "지붕 곡선은 마지막에 드러낼 때 가장 인상적이다"],
      },
      strategy: {
        goals: ["짓는 순서대로 이해", "한 단계, 한 부재", "완성의 순간을 강조"],
        direction: "고정된 시점에서 기단, 기둥, 벽체, 서까래, 지붕을 아래에서 위로 차례로 쌓아 보여준다.",
        priorities: [
          { name: "단계별 조립 보기", level: "높음" },
          { name: "부재 이름과 역할 설명", level: "높음" },
          { name: "단면·치수 보기", level: "중간" },
          { name: "음성 해설", level: "낮음" },
        ],
        features: ["스크롤 연동 조립", "부재별 설명 패널", "완성 상태 보기"],
      },
      ia: {
        sitemap: [{ root: "뷰어", children: ["기단과 초석", "기둥과 마루", "벽체와 창호", "도리와 서까래", "기와지붕"] }],
        flow: ["외관 보기", "분해된 부재 확인", "조립 따라가기", "부재 설명 읽기", "완성 확인"],
      },
      ui: [
        { title: "부재 패널", body: "현재 조립 중인 부재의 이름, 역할, 진행률을 보여주는 패널." },
        { title: "단계 표시", body: "기단부터 지붕까지 다섯 단계와 조립 상태를 텍스트와 형태로 함께 표시." },
        { title: "한지 질감 UI", body: "한지의 따뜻한 반투명 질감을 참고한 카드와 차가운 파랑 포인트의 조합." },
      ],
      result: {
        features: ["스크롤 연동 조립 뷰어", "부재별 설명", "완성된 한옥 보기"],
        validation: "예시: 시범 관람 6명 중 5명이 지붕 구조를 설명할 수 있게 됨 (실제 결과로 교체 필요).",
        limitations: ["단순화한 부재 모델", "실제 치수와 다를 수 있음"],
        next: ["실측 도면 기반 모델링", "내부 구조 단면 보기"],
        contribution: "정보 구조, 조립 인터랙션, 인터페이스 전반을 설계했습니다.",
      },
    },
  },
  {
    id: "tripi",
    number: "02",
    accent: "#2059a8",
    title: "트리피 · 여행 계획 챗봇",
    category: "AI 챗봇 / 여행 서비스",
    role: "서비스·UX/UI 디자이너",
    period: "2026 · 프로토타입",
    platform: "웹 (반응형) + Node.js 서버",
    summary: "여행 조건을 대화로 정리하고 일정을 편집하며 항공·숙소 검색으로 이어 주는 챗봇. 비행기의 각 부분이 서비스 기능이 됩니다.",
    objectLabel: "여객기",
    assembly: airplaneAssembly,
    content: {
      overview: {
        purpose: "여행 계획의 시작부터 일정표 완성, 항공·숙소 검색까지를 한 번의 대화 흐름으로 이어 줍니다.",
        background: "여행 정보는 항공, 숙소, 일정으로 흩어져 있어 사용자가 여러 서비스를 오가며 직접 정리해야 합니다.",
        target: "여행 계획을 처음부터 혼자 정리하는 20~30대 개인·소규모 여행자.",
        role: "서비스 흐름 설계, 대화 UX, 일정 보드와 검색 폼 UI, 프로토타입 구현.",
        team: "개인 프로젝트",
        deliverables: ["챗봇 프로토타입", "일정 보드 UI", "Trip.com 검색 폼", "API 키 보호 구조"],
      },
      problem: {
        existing: "여행 조건(목적지, 날짜, 인원, 예산)을 여러 곳에 반복 입력하고, 정리된 일정은 따로 만들어야 합니다.",
        context: "모바일에서 짧게 틈틈이 계획하고, 항공·숙소는 외부 사이트에서 확인하는 흐름.",
        question: "대화만으로 조건을 정리하고, 그대로 일정표와 검색으로 이어 가려면 어떻게 해야 할까?",
        statement: "여행자는 조건을 한 번만 말하면, 일정표와 항공·숙소 검색이 그 조건을 이어받아야 반복 입력 없이 계획을 끝낼 수 있다.",
        verified: ["프로토타입은 한국어 멀티턴 대화로 여행 조건을 정리하고 일차별 일정을 만든다"],
        assumptions: ["대화형 입력이 폼 입력보다 계획 시작을 쉽게 한다", "일정표 내보내기가 실제로 자주 쓰일 것이다"],
      },
      research: {
        competitors: ["항공·숙소 예약 플랫폼의 검색 폼", "일반 대화형 AI 챗봇", "여행 일정 관리 앱"],
        userResearch: ["이번 단계에서는 사용자 조사 미실시 (프로토타입 중심)"],
        journey: ["여행지 고민", "조건 정리", "일정 짜기", "항공·숙소 확인", "예약하러 이동"],
        insights: ["조건 정리와 일정 편집이 한 화면에 있어야 흐름이 끊기지 않는다", "예약은 외부로 넘기되, 넘기기 전까지의 정리는 서비스 안에서 끝낸다", "AI 답변은 예시 정보임을 분명히 알려야 한다"],
      },
      strategy: {
        goals: ["한 번 말하면 이어받는 조건", "일정을 대화와 직접 편집 모두로", "안전한 AI 연결"],
        direction: "대화로 조건을 정리하고, 일정 보드에서 직접 고치며, 마지막에 Trip.com 검색으로 넘기는 한 줄 흐름을 만든다.",
        priorities: [
          { name: "대화로 여행 조건 정리", level: "높음" },
          { name: "일차별 일정 추가·수정·삭제", level: "높음" },
          { name: "항공·숙소·기차 검색 폼", level: "중간" },
          { name: "일정표 TXT 내보내기", level: "중간" },
        ],
        features: ["멀티턴 여행 대화", "일정 보드", "검색 폼 연결", "서버에서 API 키 관리"],
      },
      ia: {
        sitemap: [
          { root: "대화", children: ["빠른 시작", "여행 조건", "AI 설정"] },
          { root: "일정 보드", children: ["일차별 일정", "일정 편집", "내보내기"] },
          { root: "검색", children: ["숙소", "항공권", "기차"] },
        ],
        flow: ["여행지·예산 말하기", "조건 정리", "일정 확인", "일정 수정", "검색으로 이동"],
      },
      ui: [
        { title: "대화와 빠른 시작", body: "목적지·예산·검색·일정표로 바로 시작하는 카드와 대화 화면." },
        { title: "일정 보드", body: "일차별 카드, 직접 추가·수정·삭제, 일정표 내보내기." },
        { title: "검색 폼", body: "숙소·항공권·기차에 따라 입력 항목이 바뀌는 Trip.com 연결 폼." },
      ],
      result: {
        features: ["Groq 기반 한국어 멀티턴 대화", "일차별 일정 편집·내보내기", "모바일 반응형 UI", "서버 측 API 키 관리"],
        validation: "사용성 테스트는 아직 하지 않았습니다. 프로토타입 동작만 확인했습니다.",
        limitations: ["Trip.com 실시간 상품·예약 API와는 연동되어 있지 않음", "항공·가격 정보는 예시이며 실제와 다를 수 있음"],
        next: ["사용자 테스트", "공식 제휴 검색 도구 연동 검토"],
        contribution: "서비스 흐름, 대화 UX, 일정 보드와 검색 폼 UI, 프로토타입 구현을 담당했습니다.",
      },
    },
  },
  siempreProject,
  gyeotaeProject,
  specTerminalProject,
];

export const getProject = (id: string) => projects.find((p) => p.id === id);
