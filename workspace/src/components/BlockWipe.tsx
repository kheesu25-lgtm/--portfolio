import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router-dom";
import { sfx } from "../audio/sfx";
import { pixelCursor } from "./pixelCursor";

type Starter = (go: () => void, accent?: string) => void;
let starter: Starter | null = null;

export function startWipe(go: () => void, accent?: string) {
  if (!starter || window.matchMedia("(prefers-reduced-motion: reduce)").matches) go();
  else starter(go, accent);
}

export function WipeLink({ to, accent, onClick, ...props }: LinkProps & { accent?: string }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <Link {...props} to={to} onClick={(event) => {
      onClick?.(event);
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (props.target && props.target !== "_self" || to === pathname) return;
      event.preventDefault();
      startWipe(() => navigate(to), accent);
    }} />
  );
}

const CELL = 40;
const COVER_MS = 270;
const REVEAL_MS = 320;

export function BlockWipeHost() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let busy = false;
    starter = (go, accent) => {
      if (busy) return;
      busy = true;
      const columns = Math.max(1, Math.ceil(window.innerWidth / CELL));
      const rows = Math.max(1, Math.ceil(window.innerHeight / CELL));
      const cells = Array.from({ length: columns * rows }, (_, index) => index);
      for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }

      canvas.width = columns;
      canvas.height = rows;
      canvas.style.cursor = `${pixelCursor(accent)}, auto`;
      canvas.hidden = false;
      const color = accent ?? "#171717";

      // Each canvas pixel is a full-size tile. Painting only newly reached tiles avoids per-tile DOM animations.
      function animate(duration: number, paint: (cell: number, index: number) => void, done: () => void) {
        let start: number | undefined;
        let next = 0;
        const tick = (now: number) => {
          start ??= now;
          const end = Math.min(cells.length, Math.floor((now - start) / duration * cells.length));
          for (; next < end; next++) paint(cells[next], next);
          if (next < cells.length) frame = requestAnimationFrame(tick);
          else frame = requestAnimationFrame(done);
        };
        frame = requestAnimationFrame(tick);
      }

      sfx.wipeCover(COVER_MS);
      animate(COVER_MS, (cell, index) => {
        const x = cell % columns;
        const y = Math.floor(cell / columns);
        context.fillStyle = "#eeece9";
        context.fillRect(x, y, 1, 1);
        context.fillStyle = color;
        context.globalAlpha = index % 4 === 0 ? 0.21 : 0.12;
        context.fillRect(x, y, 1, 1);
        context.globalAlpha = 1;
      }, () => {
        go();
        sfx.wipeReveal(REVEAL_MS);
        animate(REVEAL_MS, (cell) => context.clearRect(cell % columns, Math.floor(cell / columns), 1, 1), () => {
          canvas.hidden = true;
          busy = false;
        });
      });
    };

    return () => {
      cancelAnimationFrame(frame);
      starter = null;
    };
  }, []);

  return <canvas ref={canvasRef} className="wipe" aria-hidden="true" hidden />;
}
