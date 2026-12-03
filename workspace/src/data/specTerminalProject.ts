import type { Project } from "./projects";
import { specTerminalAssembly } from "./specTerminal";

const repository = "https://github.com/kheesu25-lgtm/--A2UI";

export const specTerminalProject: Project = {
  id: "spec-terminal",
  number: "05",
  title: "스펙터미널 · 말로 맞추는 PC 견적",
  accent: "#286044",
  category: "AI 구매 가이드 / 음성 인터랙션",
  role: "1인 기획·디자인·구현",
  period: "2026.12",
  platform: "모바일 웹",
  summary: "쓰려는 프로그램과 예산을 말하거나 입력하면, 용도에 맞는 노트북과 조립 PC를 추천하고 비교·조정할 수 있는 견적 도우미.",
  objectLabel: "레트로 CRT 컴퓨터",
  assembly: specTerminalAssembly,
  designSystem: {
    source: "https://www.figma.com/design/YxjVr7nEkJO163aZwyuul2/A2UI?node-id=163-67491",
    colors: [
      { name: "CRT 배경", value: "#0B120E", use: "대화와 추천 결과가 표시되는 화면" },
      { name: "강조색", value: "#B6FF8A", use: "핵심 질문과 가격, 활성 상태" },
      { name: "밝은 외장", value: "#F2F3F0", use: "화면을 감싸는 베젤과 조작부" },
    ],
    colorCombinations: [
      { src: "/spec-terminal/colors-conversation.png", alt: "기본 대화에서 쓰는 색과 권장 비율", width: 586, height: 271 },
      { src: "/spec-terminal/colors-selection.png", alt: "선택과 주 동작을 표시하는 색과 권장 비율", width: 586, height: 271 },
      { src: "/spec-terminal/colors-home-menu.png", alt: "홈 메뉴의 역할을 구분하는 색과 권장 비율", width: 586, height: 271 },
      { src: "/spec-terminal/colors-status.png", alt: "상태 표시에 쓰는 색과 권장 비율", width: 586, height: 271 },
      { src: "/spec-terminal/colors-heading.png", alt: "제목과 강조에 쓰는 색과 권장 비율", width: 586, height: 243 },
      { src: "/spec-terminal/colors-controls.png", alt: "하단 조작부에 쓰는 색과 권장 비율", width: 586, height: 243 },
    ],
    typefaces: [
      { name: "IBM Plex Sans KR", className: "design-system__type--body", sample: "어떤 용도로 사용하시나요?", use: "한글 질문과 답변, 조작 안내" },
      { name: "VT323", className: "design-system__type--metrics", sample: "FPS 144 / 700,000 KRW", use: "가격·FPS 같은 수치와 영문 계측 라벨" },
    ],
  },
  screenshots: [
    {
      src: "/spec-terminal/home.png",
      title: "홈 · 상담 시작",
      alt: "녹색 CRT 화면에 노트북 추천, PC 견적, 부품 가이드, 내 컴퓨터 메뉴와 음성 입력이 표시된 홈",
      caption: "말하거나 메뉴를 눌러 노트북 추천과 PC 견적을 시작하는 화면입니다.",
      width: 402,
      height: 854,
    },
    {
      src: "/spec-terminal/conditions.png",
      title: "노트북 · 조건 입력",
      alt: "노트북 추천을 받기 전에 사용 조건을 입력하는 CRT 상담 화면",
      caption: "사용 목적과 예산 등 추천에 필요한 조건을 한 화면에서 정리합니다.",
      width: 402,
      height: 889,
    },
    {
      src: "/spec-terminal/parts.png",
      title: "PC · 부품 직접 선택",
      alt: "선택한 부품의 합계와 그래픽카드 후보별 가격, 호환 여부가 표시된 화면",
      caption: "부품을 하나씩 고르면서 가격과 호환성을 확인합니다. 화면의 가격은 시연용입니다.",
      width: 360,
      height: 1600,
    },
    {
      src: "/spec-terminal/parts-guide.png",
      title: "부품 가이드 · 메모리(RAM)",
      alt: "메모리 그림과 함께 RAM의 역할, CPU·SSD와의 관계, 구매 기준을 설명하는 부품 가이드 화면",
      caption: "메모리를 작업 책상에 비유해, 어떤 일을 하고 용량이 부족하면 무엇이 달라지는지 설명합니다.",
      width: 402,
      height: 1190,
    },
  ],
  links: [
    { label: "GitHub 저장소", url: repository },
    { label: "디자인 시스템", url: `${repository}/blob/main/docs/DESIGN.md` },
    { label: "제품 요구사항", url: `${repository}/blob/main/docs/PRD.md` },
  ],
  content: {
    overview: {
      purpose: "구매자가 쓰려는 프로그램과 예산을 말하면, 적합한 사양과 그 이유를 이해하고 견적을 직접 조정할 수 있게 한다.",
      background: "가격 비교 사이트의 필터와 사양 용어가 익숙하지 않으면, 추천을 받아도 내 용도에 맞는지 판단하기 어렵다.",
      target: "첫 노트북을 고르는 구매자와 조립 PC의 후보를 비교하려는 사용자",
      role: "구매 흐름과 CRT 화면을 설계하고, 음성 입력과 추천·비교·견적 인터페이스를 구현했다.",
      team: "개인 프로젝트",
      deliverables: ["모바일 웹 앱", "A2UI 컴포넌트 카탈로그", "CRT 디자인 시스템", "PC 부품 호환성 검사"],
    },
    problem: {
      existing: "초보 구매자는 CPU나 GPU 같은 용어를 먼저 이해해야 필터를 고를 수 있고, 텍스트 답변만으로는 후보를 나란히 비교하기 어렵다.",
      context: "과제용 노트북부터 게임, 3D, 로컬 AI, 디자인·영상 편집을 위한 PC까지 용도마다 중요한 조건이 달라진다.",
      question: "쓰려는 프로그램과 예산만으로 어떻게 스스로 납득할 수 있는 구성을 고르게 할까?",
      statement: "구매자의 말을 구성 조건으로 바꾸고, 추천 이유와 부품 변경의 영향을 화면에서 비교할 수 있게 한다.",
      verified: ["저장소의 카탈로그는 시연용 가격을 포함한다.", "부품 변경 후 수정 항목과 총액 차이를 표시한다."],
      assumptions: ["사용 용도부터 물으면 사양을 직접 입력하는 부담이 줄어든다.", "총액과 핵심 부품을 먼저 보면 상세 견적을 읽기 쉽다."],
    },
    research: {
      competitors: ["사양 필터 중심 가격 비교 사이트", "텍스트 챗봇 추천", "부품을 개별 선택하는 견적 도구"],
      userResearch: ["제품 요구사항에서 초보 구매자와 용도는 명확하지만 비교가 번거로운 구매자를 주요 타깃으로 설정했다."],
      journey: ["용도를 말하기", "예산과 추가 조건 답하기", "후보를 비교하기", "부품을 바꾸거나 견적 확정하기"],
      insights: ["용도와 연결해 사양을 설명한다.", "가격과 핵심 부품을 먼저 읽을 수 있게 한다.", "호환 여부와 변경 금액을 선택한 자리에서 확인하게 한다."],
    },
    strategy: {
      goals: ["음성 또는 텍스트로 상담 시작", "검색한 카탈로그에 근거한 추천", "비교와 수정이 가능한 견적"],
      direction: "서버가 상담 단계에 맞춰 A2UI 화면을 구성하고, 사용자는 카드와 비교표에서 조건과 결과를 직접 조정한다.",
      priorities: [
        { name: "용도·예산 파악과 추천", level: "높음" },
        { name: "부품 호환성 및 총액 확인", level: "높음" },
        { name: "현재 기기와 추천 구성 비교", level: "중간" },
      ],
      features: ["브라우저 음성 인식·합성", "Gemini 임베딩 기반 검색", "A2UI 카탈로그 렌더링", "조립 조건 확인"],
    },
    ia: {
      sitemap: [
        { root: "추천", children: ["노트북 후보 비교", "PC 견적", "부품 직접 선택"] },
        { root: "판단 도구", children: ["부품 가이드", "내 컴퓨터 사양 저장·비교"] },
      ],
      flow: ["용도 선택", "음성 또는 텍스트 입력", "예산 입력", "추천 비교", "견적 확인·수정"],
    },
    ui: [
      { title: "CRT 화면과 물리 키", body: "무광 외장, 어두운 녹색 화면, 픽셀 계기판, 키캡을 닮은 입력 버튼으로 상담과 선택 영역을 구분했다." },
      { title: "상황에 맞춰 바뀌는 상담 화면", body: "조건을 더 물을 땐 선택 버튼과 입력창을, 결과가 나오면 추천 카드와 비교표를 보여준다." },
      { title: "총액 먼저, 부품은 필요할 때", body: "총액과 CPU·GPU·메모리를 먼저 보여주고 상세 견적은 열어서 확인한다. 부품 교체 뒤에는 바뀐 항목과 가격 차이를 표시한다." },
    ],
    result: {
      features: ["노트북 추천·비교", "PC 견적 및 부품 교체", "부품 가이드", "내 컴퓨터 사양 저장"],
      validation: "저장소에 핵심 로직을 확인하는 tests/test_core.py가 포함되어 있다.",
      limitations: ["기본 카탈로그의 가격은 시연용이다.", "실제 판매처 가격 조회는 ReefAPI 다나와 연동이 설정된 환경에서 제공된다."],
      next: ["초보 구매자가 추천 이유와 부품 변경의 영향을 이해하는지 확인한다."],
      contribution: "프로젝트의 기획, CRT 디자인 시스템, 음성·텍스트 상담과 비교·견적 흐름을 구성했다.",
    },
  },
};
