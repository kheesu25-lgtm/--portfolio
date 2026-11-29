import { useEffect, useState, type CSSProperties } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/Header";
import { BlockWipeHost } from "../components/BlockWipe";
import { CrtZoomHost } from "../components/CrtZoom";
import { SoundHost } from "../components/SoundHost";
import { getProject } from "../data/projects";
import { pixelCursor } from "../components/pixelCursor";

/** Restores scroll on route changes and resolves #anchors; browser back/forward keep working. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = window.setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "auto" });
      }, 30);
      return () => window.clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const [homeAccent, setHomeAccent] = useState<string>();
  const projectMatch = /^\/projects\/([^/]+)(?:\/detail)?\/?$/i.exec(pathname);
  const project = projectMatch ? getProject(projectMatch[1]) : undefined;
  const accent = pathname === "/" ? homeAccent : project?.accent;

  return (
    <div className="site" style={{
      "--accent": accent,
      "--pixel-cursor": pixelCursor(accent),
      "--pixel-pointer": pixelCursor(accent, true),
    } as CSSProperties}>
      <a href="#main-start" className="skip">Skip to content</a>
      <Header />
      <SoundHost />
      <BlockWipeHost />
      <CrtZoomHost />
      <ScrollManager />
      <div id="main-start">
        <Outlet context={setHomeAccent} />
      </div>
    </div>
  );
}
