import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { SoundToggle } from "./SoundHost";


export default function Header() {
  const { pathname } = useLocation();
  const bar = useRef<HTMLDivElement>(null);
  const isHome = pathname === "/";

  // 문서 스크롤 진행 표시: DOM에 직접 써서 스크롤 중 React 리렌더를 막습니다.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo" aria-label="OBJECT IN PROGRESS — 홈">
          <span className="logo__mark" aria-hidden="true">OIP</span>
          <span className="logo__text tech">OBJECT IN PROGRESS</span>
          <span className="logo__name tech">권희수</span>
        </Link>
        <nav aria-label="주 메뉴">
          <ul className="nav">
            {!isHome && (
              <li>
                <Link to="/" className="nav__link">← 처음으로</Link>
              </li>
            )}
            <li>
              <SoundToggle />
            </li>
          </ul>
        </nav>
      </div>
      <div className="header__progress" aria-hidden="true">
        <div ref={bar} className="header__progress-bar" />
      </div>
    </header>
  );
}
