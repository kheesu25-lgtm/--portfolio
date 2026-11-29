import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { startWipe, WipeLink } from "../components/BlockWipe";
import { getProject, projects } from "../data/projects";
import AssemblyView from "../assembly/AssemblyView";
import { useScrollProgress } from "../hooks/useScrollProgress";
import { activePart } from "../assembly/AssemblyEngine";
import CountUp from "../components/CountUp";
import { sfx } from "../audio/sfx";

const SITE_TITLE = "OBJECT IN PROGRESS — 권희수";

function Step({ n, label, title, children }: { n: string; label: string; title: string; children: ReactNode }) {
  return (
    <section className="step" aria-label={label}>
      <p className="tech step__n">{n} · {label}</p>
      <h2 className="step__title">{title}</h2>
      {children}
    </section>
  );
}

export default function ProjectPage() {
  const { id } = useParams();
  const project = getProject(id ?? "");
  const storyRef = useRef<HTMLDivElement>(null);
  const { progressRef, progress } = useScrollProgress(storyRef);
  const navigate = useNavigate();
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => {
    if (project) document.title = `${project.title} — 권희수`;
    return () => { document.title = SITE_TITLE; };
  }, [project]);

  // 모션: 페이드·슬라이드 인 + 스태거(Fade/Slide/Stagger) 와 현재 단계 강조(Staging)
  useEffect(() => {
    const root = storyRef.current?.querySelector<HTMLElement>(".story__text");
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("reveal-ready");
    const steps = [...root.querySelectorAll<HTMLElement>(".step")];
    const enter = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("is-in")), { threshold: 0.25 });
    const focus = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-active", e.isIntersecting)), { rootMargin: "-42% 0px -42% 0px" });
    steps.forEach((s) => { enter.observe(s); focus.observe(s); });
    return () => { enter.disconnect(); focus.disconnect(); root.classList.remove("reveal-ready"); };
  }, [project]);

  // 스크롤로 부품이 하나씩 제자리에 들어갈 때 "딱", 완성되면 팡파르. 되돌리면 낮은 소리.
  const parts = project?.assembly.parts;
  const curPart = parts && progress < 0.95 ? activePart(parts, progress) : null;
  const partIdx = !parts ? -1 : curPart ? parts.indexOf(curPart) : parts.length;
  const total = parts?.length ?? 0;
  const prevIdx = useRef<number | null>(null);
  useEffect(() => {
    const before = prevIdx.current;
    prevIdx.current = partIdx;
    if (before === null || before === partIdx || partIdx < 0) return;
    if (partIdx >= total) sfx.complete();
    else if (partIdx > before) sfx.land(partIdx);
    else sfx.undo(partIdx);
  }, [partIdx, total]);

  if (!project) {
    return (
      <main className="container section">
        <h1 className="section__title">프로젝트를 찾을 수 없습니다</h1>
        <Link to="/" className="btn">← 처음으로</Link>
      </main>
    );
  }

  const i = projects.findIndex((p) => p.id === project.id);
  const next = projects[(i + 1) % projects.length];
  const c = project.content;
  const spec = project.assembly;
  const part = progress >= 0.95 ? null : activePart(spec.parts, progress);
  const caption = part ? part.name : "완성";
  const done = !part;
  const detailPath = `/projects/${project.id}/detail`;

  // 완성된 오브젝트를 누르면 모든 프로젝트가 같은 8비트 연출(통통 튀며 깜빡 + 반짝이 + 블록 전환)로 상세 화면에 들어갑니다.
  const hasScreen = false;
  const enter = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (grabbing) return;
    sfx.select();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return navigate(detailPath);
    setGrabbing(true);
    sfx.bounce();
    window.setTimeout(sfx.sparkle, 200);
    window.setTimeout(() => startWipe(() => navigate(detailPath), project.accent), 420);
  };

  return (
    <main className="project">
      <div ref={storyRef} className="story">
        <div className="story__text">
          <header className="step step--intro">
            <p className="tech step__n">프로젝트 {project.number} · {project.category}</p>
            <h1 className="step__title step__title--lg">{project.title}</h1>
            <p className="step__lead">{project.summary}</p>
            <p className="tech step__meta">{project.role} · {project.period}</p>
            <p className="tech step__stats">
              <span><CountUp to={spec.parts.length} /> 부품</span>
              <span><CountUp to={spec.parts.length} /> 조립 단계</span>
            </p>
            <p className="tech step__hint">아래로 스크롤 ↓</p>
          </header>

          <Step n="01" label="개요" title="왜 만들었나">
            <p className="step__lead">{c.overview.purpose}</p>
            <p className="step__body">{c.overview.background}</p>
          </Step>

          <Step n="02" label="문제" title="무엇이 문제였나">
            <blockquote className="step__quote">{c.problem.statement}</blockquote>
            <p className="step__body">{c.problem.verified[0]}</p>
          </Step>

          <Step n="03" label="리서치" title="무엇을 알게 됐나">
            <ul className="step__list">
              {c.research.insights.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </Step>

          <Step n="04" label="전략" title="어떻게 풀었나">
            <p className="step__lead">{c.strategy.direction}</p>
            <ul className="step__chips">
              {c.strategy.goals.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </Step>

          <Step n="05" label="구조" title="어떻게 이어지나">
            <ol className="flow">{c.ia.flow.map((s) => <li key={s}>{s}</li>)}</ol>
          </Step>

          <Step n="06" label="결과" title="완성된 모습">
            <p className="step__lead">{spec.finalState}</p>
            <p className="tech step__hint">오른쪽 완성된 오브젝트를 눌러 상세 화면으로 들어가세요 ▶</p>
            <p className="step__body">{c.result.validation}</p>
            <p className="tech step__meta">내가 한 일 · {c.result.contribution}</p>
            <nav className="step__nav" aria-label="프로젝트 이동">
              <Link to={detailPath} className="btn btn--solid" onClick={enter}>상세 보기 ▶</Link>
              <Link to="/" className="btn">← 처음으로</Link>
              <WipeLink to={`/projects/${next.id}`} accent={next.accent} className="btn">다음: {next.title} →</WipeLink>
            </nav>
          </Step>
        </div>

        <aside className="story__object" aria-label={`${project.objectLabel} 조립 오브젝트`}>
          <div className={`story__card${grabbing && !hasScreen ? " is-grab" : ""}`}>
            <AssemblyView spec={spec} progressRef={progressRef} progress={progress} />
            <Link
              to={detailPath}
              onClick={enter}
              tabIndex={done ? 0 : -1}
              aria-hidden={!done}
              aria-label="완성된 오브젝트를 눌러 프로젝트 상세 화면으로 들어가기"
              className={`story__enter${done ? " is-on" : ""}`}
            >
              <span className="story__enter-cta">▶ 눌러서 상세 보기</span>
            </Link>
            {grabbing && !hasScreen && (
              <div className="sparks" aria-hidden="true">
                {Array.from({ length: 12 }, (_, k) => {
                  const ang = (k / 12) * Math.PI * 2;
                  const r = 90 + (k % 3) * 36;
                  return <i key={k} className={k % 2 ? "spark spark--y" : "spark"} style={{ ["--x" as string]: `${Math.round(Math.cos(ang) * r)}px`, ["--y" as string]: `${Math.round(Math.sin(ang) * r)}px`, animationDelay: `${(k % 4) * 60}ms` }} />;
                })}
              </div>
            )}
            <p className="tech story__caption" aria-live="polite">
              {String(Math.round(progress * 100)).padStart(3, "0")}% · <span key={part ? "going" : "done"} className={part ? undefined : "pop"}>{part ? caption : "완성 ✓"}</span>
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
