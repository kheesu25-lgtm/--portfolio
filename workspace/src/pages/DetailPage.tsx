import { useEffect, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { WipeLink } from "../components/BlockWipe";
import { getProject, projects, type ProjectScreen } from "../data/projects";

const SITE_TITLE = "OBJECT IN PROGRESS — 권희수";

const SECTIONS = [
  { id: "overview", n: "01", label: "개요" },
  { id: "problem", n: "02", label: "배경과 문제" },
  { id: "research", n: "03", label: "리서치" },
  { id: "strategy", n: "04", label: "UX 전략" },
  { id: "ia", n: "05", label: "정보 구조" },
  { id: "ui", n: "06", label: "UI 디자인" },
  { id: "design-system", n: "06-1", label: "디자인 시스템" },
  { id: "result", n: "07", label: "결과와 회고" },
];

function Section({ id, children }: { id: string; children: ReactNode }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return (
    <section className="dsec" id={id} aria-labelledby={`${id}-t`}>
      <p className="tech dsec__n">{s.n} / {s.label}</p>
      <h2 id={`${id}-t`} className="dsec__title">{s.label}</h2>
      {children}
    </section>
  );
}

const List = ({ items }: { items: string[] }) => (
  <ul className="plain">{items.map((i) => <li key={i}>{i}</li>)}</ul>
);

function ScreenGallery({ images, label }: { images: ProjectScreen[]; label: string }) {
  return (
    <div className="detail__screens" aria-label={label}>
      {images.map(({ src, title, alt, caption, width, height }) => (
        <figure key={src} className="detail__screen" data-landscape={width > height || undefined}>
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`${title} 이미지 크게 보기`}>
            <img src={src} alt={alt} width={width} height={height} loading="lazy" />
          </a>
          <figcaption><strong>{title}</strong><p>{caption}</p></figcaption>
        </figure>
      ))}
    </div>
  );
}

/** 프로젝트 상세 화면: 오프닝에서 오브젝트를 완성하면 들어오는 본 페이지. */
export default function DetailPage() {
  const { id } = useParams();
  const project = getProject(id ?? "");

  useEffect(() => {
    if (project) document.title = `${project.title} 상세 — 권희수`;
    return () => { document.title = SITE_TITLE; };
  }, [project]);

  if (!project) {
    return (
      <main className="container section">
        <h1 className="section__title">프로젝트를 찾을 수 없습니다</h1>
        <WipeLink to="/" className="btn">처음으로</WipeLink>
      </main>
    );
  }

  const i = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const c = project.content;

  return (
    <main className="detail">
      <header className="detail__hero">
        <div className="detail__heroText">
          <p className="tech">프로젝트 {project.number} · {project.category}</p>
          <h1 className="detail__title">{project.title}</h1>
          <p className="step__lead">{project.summary}</p>
          <dl className="detail__meta">
            <div><dt className="tech">역할</dt><dd>{project.role}</dd></div>
            <div><dt className="tech">기간</dt><dd>{project.period}</dd></div>
            <div><dt className="tech">플랫폼</dt><dd>{project.platform}</dd></div>
            <div><dt className="tech">오브젝트</dt><dd>{project.objectLabel}</dd></div>
          </dl>
          <nav className="step__nav" aria-label="이동">
            <WipeLink to={`/projects/${project.id}`} accent={project.accent} className="btn">조립 오프닝 다시 보기</WipeLink>
            <WipeLink to="/" className="btn">처음으로</WipeLink>
          </nav>
        </div>
        <img
          className="detail__object"
          src={`/previews/${project.id}.png`}
          alt={`완성된 ${project.objectLabel}`}
          onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
        />
      </header>

      <div className="detail__body">
        <nav className="detail__index" aria-label="목차">
          <p className="tech">목차</p>
          <ol>
            {SECTIONS.filter((s) => s.id !== "design-system" || project.designSystem).map((s) => (
              <li key={s.id}><a href={`#${s.id}`}><span className="tech">{s.n}</span> {s.label}</a></li>
            ))}
          </ol>
        </nav>

        <div className="detail__sections">
          <Section id="overview">
            <div className="two-col">
              <dl className="defs">
                <dt className="tech">목적</dt><dd>{c.overview.purpose}</dd>
                <dt className="tech">배경</dt><dd>{c.overview.background}</dd>
                <dt className="tech">타깃 사용자</dt><dd>{c.overview.target}</dd>
                <dt className="tech">나의 역할</dt><dd>{c.overview.role}</dd>
                <dt className="tech">팀 구성</dt><dd>{c.overview.team}</dd>
              </dl>
              <div className="panel"><p className="tech">산출물</p><List items={c.overview.deliverables} /></div>
            </div>
          </Section>

          <Section id="problem">
            <div className="two-col">
              <dl className="defs">
                <dt className="tech">기존 문제</dt><dd>{c.problem.existing}</dd>
                <dt className="tech">맥락</dt><dd>{c.problem.context}</dd>
                <dt className="tech">리서치 질문</dt><dd>{c.problem.question}</dd>
              </dl>
              <blockquote className="statement"><span className="tech">문제 정의</span>{c.problem.statement}</blockquote>
            </div>
            <div className="two-col">
              <div className="panel"><p className="tech">검증된 사실</p><List items={c.problem.verified} /></div>
              <div className="panel panel--dashed"><p className="tech">가정 (미검증)</p><List items={c.problem.assumptions} /></div>
            </div>
          </Section>

          <Section id="research">
            <div className="three-col">
              <div className="panel"><p className="tech">경쟁사 분석</p><List items={c.research.competitors} /></div>
              <div className="panel"><p className="tech">사용자 리서치</p><List items={c.research.userResearch} /></div>
              <div className="panel"><p className="tech">핵심 인사이트</p><List items={c.research.insights} /></div>
            </div>
            <p className="tech flow-label">사용자 여정</p>
            <ol className="flow">{c.research.journey.map((s) => <li key={s}>{s}</li>)}</ol>
          </Section>

          <Section id="strategy">
            <p className="step__lead">{c.strategy.direction}</p>
            <div className="three-col">
              <div className="panel"><p className="tech">디자인 목표</p><List items={c.strategy.goals} /></div>
              <div className="panel">
                <p className="tech">우선순위</p>
                <ul className="plain">{c.strategy.priorities.map((p) => <li key={p.name}>{p.name} <span className="tag">{p.level}</span></li>)}</ul>
              </div>
              <div className="panel"><p className="tech">핵심 기능</p><List items={c.strategy.features} /></div>
            </div>
          </Section>

          <Section id="ia">
            <div className="sitemap">
              {c.ia.sitemap.map((s) => (
                <div key={s.root} className="sitemap__col">
                  <p className="sitemap__root">{s.root}</p>
                  <ul>{s.children.map((ch) => <li key={ch}>{ch}</li>)}</ul>
                </div>
              ))}
            </div>
            <p className="tech flow-label">태스크 플로우</p>
            <ol className="flow">{c.ia.flow.map((s) => <li key={s}>{s}</li>)}</ol>
          </Section>

          <Section id="ui">
            {project.screenshots && (
              <ScreenGallery images={project.screenshots} label="프로젝트 화면 이미지" />
            )}
            <div className="three-col">
              {c.ui.map((u) => (
                <div key={u.title} className="panel"><p className="tech">{u.title}</p><p>{u.body}</p></div>
              ))}
            </div>
          </Section>

          {project.designSystem && (
            <Section id="design-system">
              <div className="design-system__palette">
                <h3>색상</h3>
                <p>짙은 녹색 화면에 형광 녹색으로 견적과 선택 상태를 표시하고, 밝은 외장으로 조작부를 구분했습니다.</p>
                <dl className="design-system__colors">
                  {project.designSystem.colors.map(({ name, value, use }) => (
                    <div key={value} className="design-system__color">
                      <dt><span className="design-system__swatch" style={{ backgroundColor: value }} aria-hidden="true" /><span>{name} <code>{value}</code></span></dt>
                      <dd>{use}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="design-system__group">
                <h3>상황별 색 조합 (권장 비율)</h3>
                <div className="design-system__grid">
                  {project.designSystem.colorCombinations.map(({ src, alt, width, height }) => (
                    <a key={src} href={src} target="_blank" rel="noopener noreferrer" aria-label={`${alt} 이미지 크게 보기`}>
                      <img className="design-system__combination" src={src} alt={alt} width={width} height={height} loading="lazy" />
                    </a>
                  ))}
                </div>
              </div>
              <div className="design-system__group">
                <h3>서체</h3>
                <dl className="design-system__grid">
                  {project.designSystem.typefaces.map(({ name, className, sample, use }) => (
                    <div key={name} className="design-system__type">
                      <dt className={className} lang="en">{name}</dt>
                      <dd><span className={className}>{sample}</span><small>{use}</small></dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="design-system__group">
                <h3>그래프와 버튼</h3>
                <div className="design-system__grid">
                  <figure className="design-system__example">
                    <div className="design-system__demo design-system__demo--crt">
                      <img src="/spec-terminal/design-fit.png" width="289" height="142" alt="노트북이 사용자 용도에 얼마나 적합한지 78점과 가로 막대로 표시한 카드" loading="lazy" />
                    </div>
                    <figcaption><strong>용도 적합도.</strong> 추천 노트북이 내 용도에 얼마나 잘 맞는지 점수와 가로 막대로 표시합니다.</figcaption>
                  </figure>
                  <figure className="design-system__example">
                    <div className="design-system__demo design-system__demo--crt">
                      <img src="/spec-terminal/design-spec-level.png" width="348" height="367" alt="CPU와 그래픽 성능을 구간형 막대로 표시하고 삼각형으로 필요한 수준을 표시한 카드" loading="lazy" />
                    </div>
                    <figcaption><strong>사양 비교.</strong> CPU와 그래픽 성능을 구간형 막대로 표시하고, 내 용도에 필요한 수준은 삼각형으로 표시합니다.</figcaption>
                  </figure>
                  <figure className="design-system__example">
                    <div className="design-system__demo design-system__demo--crt">
                      <img src="/spec-terminal/design-gauge.png" width="186" height="25" alt="반원형 계기판과 쾌적한 게임 3/3 · 호환 가능 표시" loading="lazy" />
                    </div>
                    <figcaption>계기판처럼 보이는 반원으로 쾌적하게 실행할 수 있는 게임 수를 표시합니다.</figcaption>
                  </figure>
                  <figure className="design-system__example">
                    <div className="design-system__demo design-system__demo--controls">
                      <img src="/spec-terminal/design-new-chat.png" width="68" height="33" alt="사각형 새 채팅 키" loading="lazy" />
                      <img src="/spec-terminal/design-send.png" width="46" height="49" alt="빨간 원형 전송 키" loading="lazy" />
                    </div>
                    <figcaption>사각 키로 새 채팅을 시작하고, 빨간 원형 키로 메시지를 보냅니다.</figcaption>
                  </figure>
                </div>
              </div>
              <div className="design-system__footer">
                <a href={project.designSystem.source} className="btn" target="_blank" rel="noopener noreferrer">피그마 원본 보기 ↗</a>
              </div>
            </Section>
          )}

          <Section id="result">
            <div className="two-col">
              <div className="panel"><p className="tech">구현한 기능</p><List items={c.result.features} /><p className="tech">검증 결과</p><p>{c.result.validation}</p></div>
              <div className="panel"><p className="tech">한계</p><List items={c.result.limitations} /><p className="tech">다음 개선 방향</p><List items={c.result.next} /></div>
            </div>
            <p className="step__lead"><span className="tech">나의 기여 — </span>{c.result.contribution}</p>
            {project.links && (
              <nav className="step__nav" aria-label="프로젝트 자료">
                {project.links.map(({ label, url }) => (
                  <a key={url} href={url} className="btn" target="_blank" rel="noopener noreferrer">{label}</a>
                ))}
              </nav>
            )}
          </Section>

          <nav className="pager" aria-label="프로젝트 이동">
            <WipeLink to={`/projects/${prev.id}`} accent={prev.accent} className="pager__link"><span className="tech">이전 프로젝트</span>{prev.title}</WipeLink>
            <WipeLink to={`/projects/${next.id}`} accent={next.accent} className="pager__link pager__link--next"><span className="tech">다음 프로젝트</span>{next.title}</WipeLink>
          </nav>
        </div>
      </div>
    </main>
  );
}
