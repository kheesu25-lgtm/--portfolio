import { useEffect, useRef } from "react";
import { WipeLink } from "../components/BlockWipe";
import AssemblyView from "../assembly/AssemblyView";
import AssemblyCaption, { AssemblyScrollHint } from "../assembly/AssemblyCaption";
import { activePart } from "../assembly/AssemblyEngine";
import { gameBoyAssembly } from "../data/gameboy";
import { useScrollProgress } from "../hooks/useScrollProgress";

const board = "/about/design-board.png";

export default function AboutPage() {
  const storyRef = useRef<HTMLDivElement>(null);
  const { progressRef, progress } = useScrollProgress(storyRef);
  const part = activePart(gameBoyAssembly.parts, progress);
  const done = !part;

  useEffect(() => {
    document.title = "권희수 소개 — OBJECT IN PROGRESS";
    return () => { document.title = "OBJECT IN PROGRESS — 인터랙티브 UX/UI 포트폴리오"; };
  }, []);

  return (
    <main className="about">
      <div className="container about__container">
        <div ref={storyRef} className="about__story">
          <div className="about__copy">
            <header className="about__chapter about__intro">
              <p className="tech">권희수 · 디자인 취향</p>
              <h1>구조가 보이는<br />것들에 끌립니다</h1>
              <AssemblyScrollHint progress={progress} />
              <p className="about__lead">멀리서 보면 하나의 형태지만, 가까이 가면 부품과 연결이 보이는 물건을 좋아합니다. 투명 게임보이를 조립하면서 그 취향을 이야기합니다.</p>
            </header>

            <section className="about__chapter" aria-labelledby="clear-title">
              <p className="tech">01 · 투명 외장</p>
              <h2 id="clear-title">구조를 드러내는 외장</h2>
              <div className="about__reference">
                <div className="about__sample about__sample--console">
                  <img src={board} alt="기판과 조작부가 투명 외장 너머로 보이는 휴대용 게임기" width={585} height={759} loading="lazy" />
                </div>
                <p>투명 게임보이처럼 외장 너머로 기판과 버튼이 보이는 제품을 좋아합니다. 부품이 어디에 놓이고 어떻게 연결되는지 드러날 때, 익숙한 물건도 한 번 더 들여다보게 됩니다.</p>
              </div>
            </section>

            <section className="about__chapter" aria-labelledby="circuit-title">
              <p className="tech">02 · 기판</p>
              <h2 id="circuit-title">복잡함 속의 질서</h2>
              <div className="about__reference">
                <div className="about__sample about__sample--butterfly">
                  <img src={board} alt="나비의 실루엣 안에 기판과 전자 부품을 배열한 테크노-오가닉 작품" width={585} height={759} loading="lazy" />
                </div>
                <p>테크노-오가닉 아트의 나비는 멀리서 보면 하나의 생물이고, 가까이서는 전자 부품의 배열입니다. 생체모방에서 잎맥을 관찰하듯, 복잡해 보이는 선도 어디로 이어지는지 따라가면 질서가 읽힙니다.</p>
              </div>
            </section>

            <section className="about__chapter" aria-labelledby="controls-title">
              <p className="tech">03 · 화면과 조작부</p>
              <h2 id="controls-title">다음 행동이 보이는 화면</h2>
              <p className="about__lead">버튼을 누르면 무엇이 바뀌고, 다음에 무엇을 할 수 있는지가 분명한 화면을 만들고 싶습니다. 서비스에서도 사용자가 현재 위치와 다음 선택을 스스로 읽을 수 있도록 흐름부터 설계합니다.</p>
            </section>

            <section className="about__chapter about__chapter--end" aria-labelledby="goal-title">
              <p className="tech">04 · 투명 전면</p>
              <h2 id="goal-title">두 번 읽히는 구조를 만드는 디자이너</h2>
              <p className="about__lead">첫눈에는 전체 흐름을 이해하고, 더 들여다보면 왜 그렇게 작동하는지 알 수 있는 경험을 만들고 싶습니다. 복잡한 서비스도 필요한 관계와 선택을 앞에 드러내, 사용자가 다음 행동을 스스로 결정할 수 있게 하고 싶습니다.</p>
              <nav className="about__nav" aria-label="소개 상세와 참고 자료">
                <WipeLink to="/about/detail" className="btn btn--solid">나의 이력 보기</WipeLink>
                <a href={board} className="btn" target="_blank" rel="noopener noreferrer">디자인 취향 보드</a>
              </nav>
            </section>
          </div>

          <aside className="about__object" aria-label="스크롤에 따라 조립되는 투명 게임보이">
            <div className="about__stage">
              <AssemblyView spec={gameBoyAssembly} progressRef={progressRef} progress={progress} />
              {done && <WipeLink to="/about/detail" className="about__objectLink" aria-label="완성된 게임보이에서 나의 이력 보기" />}
            </div>
            <AssemblyCaption
              className="about__caption"
              progress={progress}
              parts={gameBoyAssembly.parts}
              partIndex={part ? gameBoyAssembly.parts.indexOf(part) : gameBoyAssembly.parts.length}
              completeText="조립 완료 · 누르면 이력 보기"
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
