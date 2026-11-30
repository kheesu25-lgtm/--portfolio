import { useEffect, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import { WipeLink } from "../components/BlockWipe";
import { getProject, projects } from "../data/projects";

const SITE_TITLE = "OBJECT IN PROGRESS — 권희수";

const SECTIONS = [
  { id: "overview", n: "01", label: "개요" },
  { id: "problem", n: "02", label: "배경과 문제" },
  { id: "research", n: "03", label: "리서치" },
  { id: "strategy", n: "04", label: "UX 전략" },
  { id: "ia", n: "05", label: "정보 구조" },
  { id: "ui", n: "06", label: "UI 디자인" },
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
            {SECTIONS.map((s) => (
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
              <div className="detail__screens" aria-label="실제 앱 화면">
                {project.screenshots.map(({ src, title, alt, caption, width, height }) => (
                  <figure key={src} className="detail__screen" data-landscape={width > height || undefined}>
                    <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`${title} 캡처 크게 보기`}>
                      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
                    </a>
                    <figcaption><strong>{title}</strong><p>{caption}</p></figcaption>
                  </figure>
                ))}
              </div>
            )}
            <div className="three-col">
              {c.ui.map((u) => (
                <div key={u.title} className="panel"><p className="tech">{u.title}</p><p>{u.body}</p></div>
              ))}
            </div>
          </Section>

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
