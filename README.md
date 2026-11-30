# OBJECT IN PROGRESS

권희수의 UX/UI 포트폴리오입니다. 프로젝트를 선택하고 스크롤하면 카툰 스타일의 3D 오브젝트가 다섯 단계에 걸쳐 조립됩니다. 완성된 오브젝트를 누르면 프로젝트 상세 페이지로 이동합니다.

## 프로젝트

| 번호 | 프로젝트 | 오브젝트 | 키 컬러 |
| --- | --- | --- | --- |
| 01 | 한옥, 짓는 순서로 읽다 | 기단부터 지붕까지 쌓이는 한옥 | 갈색 `#805337` |
| 02 | 트리피 · 여행 계획 챗봇 | 여행 서비스의 기능을 부품으로 표현한 비행기 | 파란색 `#2059A8` |
| 03 | Siempre · AI 통합 구독 | AI 플랜과 자동 라우팅을 표현한 주크박스 | 핑크색 `#BC246B` |
| 04 | 곁에 · 말로 부르는 택시 | 어르신의 이동 절차를 다섯 부품으로 표현한 택시 | 황갈색 `#875600` |

홈의 기본 테마는 흑백입니다. 프로젝트에 마우스를 올리거나 키보드로 포커스를 옮기면 프로젝트의 키 컬러와 오브젝트 미리보기가 표시됩니다. 픽셀 커서와 페이지 전환에도 같은 색이 적용됩니다.

## 로컬 실행

Node.js 22.12 이상이 필요합니다.

```bash
cd workspace
npm ci
npm run dev
```

개발 서버가 실행되면 브라우저에서 `http://localhost:5173`을 엽니다. Windows에서는 [start.bat](workspace/start.bat)로 개발 서버를 시작할 수도 있습니다.

```bash
npm run build
npm run preview
```

빌드는 TypeScript를 검사하고 `workspace/dist/`에 정적 파일을 생성합니다. 정적 호스팅에서 프로젝트 URL로 직접 접근하려면 호스트가 앱 경로를 `index.html`로 보내도록 설정해야 합니다.

## 저장소 구성

- [workspace/src](workspace/src) — React, TypeScript, React Router, Three.js와 React Three Fiber로 구현한 사이트
- [workspace/public](workspace/public) — 파비콘과 완성 오브젝트 미리보기 이미지
- [public](public) — 독립 실행형 HTML 시안
  - [Design Taste](public/design-taste.html)
  - [Siempre Jukebox](public/siempre-jukebox.html)
  - [Simchuk Icon](public/simchuk-icon.html)

의존성은 `package-lock.json`으로 관리합니다. 환경 변수 파일, 로컬 작업 백업, `node_modules/`와 빌드 산출물은 Git에서 제외합니다.
