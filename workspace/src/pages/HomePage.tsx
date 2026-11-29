import { useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { startWipe } from "../components/BlockWipe";
import { sfx } from "../audio/sfx";
import { getProject, projects, type Project } from "../data/projects";

/** 첫 화면: 제목과 프로젝트 이름만. 이름에 올리면 완성된 오브젝트가 살짝 보입니다. */
export default function HomePage() {
  const [hover, setHover] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const frame = useRef(0);
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string | null>(null);
  const active = picked ?? hover ?? focus;
  const accent = getProject(active ?? "")?.accent;
  const setHomeAccent = useOutletContext<(accent?: string) => void>();

  useLayoutEffect(() => {
    setHomeAccent(accent);
    return () => setHomeAccent(undefined);
  }, [accent, setHomeAccent]);

  // 아이템 선택 연출: 오브젝트가 깜빡인 뒤 블록 전환으로 이동
  const go = (e: React.MouseEvent, project: Project) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (picked) return;
    const { id, accent } = project;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return navigate(`/projects/${id}`);
    setPicked(id);
    sfx.select();
    window.setTimeout(() => startWipe(() => navigate(`/projects/${id}`), accent), 360);
  };

  // 3계층 패럴랙스: 마우스 위치에 따라 배경(0.35x)·중경(0.65x)·전경(1x)이 다르게 움직임
  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
    });
  };

  return (
    <main className="index" id="top" onMouseMove={onMove}>
      <div className="index__deco" aria-hidden="true" />
      <div className="index__bg">
        {projects.map((p) => (
          <Link
            key={p.id}
            to={`/projects/${p.id}`}
            tabIndex={-1}
            aria-label={`${p.title} 상세 페이지로 이동`}
            className={`index__preview${active === p.id ? " is-on" : ""}${picked === p.id ? " is-pick" : ""}`}
            onClick={(e) => go(e, p)}
            onMouseEnter={() => setHover(p.id)}
            onMouseLeave={() => setHover(null)}
          >
            <img
              src={`/previews/${p.id}.png`}
              alt=""
              onError={(e) => ((e.currentTarget as HTMLImageElement).parentElement!.style.display = "none")}
            />
          </Link>
        ))}
      </div>

      <div className="index__inner">
        <p className="tech index__eyebrow">UX/UI 포트폴리오 · 권희수</p>
        <h1 className="index__title">
          OBJECT
          <br />
          IN PROGRESS
        </h1>
        <p className="index__tag">프로젝트를 고르면, 오브젝트가 조립됩니다.</p>

        <ol className="index__list" aria-label="프로젝트">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                to={`/projects/${p.id}`}
                className={`index__item${active === p.id ? " is-active" : ""}`}
                onClick={(e) => go(e, p)}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) setFocus(p.id);
                }}
                onBlur={() => setFocus(null)}
              >
                <span className="tech index__num">{p.number}</span>
                <span className="index__name">{p.title}</span>
                <span className="index__arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
