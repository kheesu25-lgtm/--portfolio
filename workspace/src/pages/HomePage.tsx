import { useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { startWipe, WipeLink } from "../components/BlockWipe";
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

  // 마우스 위치에 따라 텍스트를 살짝 움직입니다.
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
            data-project={p.id}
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
        <div className="tech index__eyebrow">
          <WipeLink to="/about" className="about-link" aria-label="MY OBJECT — 권희수의 디자인 취향과 방향">MY OBJECT</WipeLink>
          <p className="index__author">UX/UI 포트폴리오 · 권희수</p>
        </div>
        <h1 className="index__title">
          OBJECT
          <br />
          IN PROGRESS
        </h1>
        <p className="index__tag">프로젝트 이름을 누르면 조립이 시작됩니다.</p>

        <ol className="index__list" aria-label="프로젝트">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                to={`/projects/${p.id}`}
                className={`index__item${active === p.id ? " is-active" : ""}${picked === p.id ? " is-pressed" : ""}`}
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
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
