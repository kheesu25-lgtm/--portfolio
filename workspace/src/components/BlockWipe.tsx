import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate, type LinkProps } from "react-router-dom";
import { sfx } from "../audio/sfx";
import { pixelCursor } from "./pixelCursor";

/**
 * 8비트 게임식 화면 전환(블록 와이프).
 * 네모 블록이 대각선 방향으로 계단식(steps)으로 자라 화면을 덮고 → 화면을 바꾼 뒤 → 같은 순서로 걷힙니다.
 * (포켓몬·젤다의 던전 입장 전환 참고)
 */
type Starter = (go: () => void, accent?: string) => void;
let starter: Starter | null = null;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** go() 를 블록 전환 중간(화면이 완전히 덮였을 때)에 실행합니다. 전환을 쓸 수 없으면 즉시 실행합니다. */
export function startWipe(go: () => void, accent?: string) {
  if (!starter || reducedMotion()) go();
  else starter(go, accent);
}

export function WipeLink({ to, accent, ...props }: LinkProps & { accent: string }) {
  const navigate = useNavigate();
  return (
    <Link {...props} to={to} onClick={(event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      startWipe(() => navigate(to), accent);
    }} />
  );
}

const CELL = 72; // 블록 한 칸의 대략적인 크기(px)
const STEP = 24; // 대각선으로 퍼지는 간격(ms)
const GROW = 280; // 한 블록이 자라는 시간(ms)

type Phase = "idle" | "cover" | "reveal";

export function BlockWipeHost() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [grid, setGrid] = useState({ c: 0, r: 0 });
  const [accent, setAccent] = useState<string>();

  useEffect(() => {
    starter = (go, color) => {
      const c = Math.ceil(window.innerWidth / CELL);
      const r = Math.ceil(window.innerHeight / CELL);
      const total = (c + r - 2) * STEP + GROW;
      setGrid({ c, r });
      setAccent(color);
      setPhase("cover");
      sfx.wipeCover(total);
      window.setTimeout(() => {
        go();
        setPhase("reveal");
        sfx.wipeReveal(total);
        window.setTimeout(() => setPhase("idle"), total + 60);
      }, total + 80);
    };
    return () => {
      starter = null;
    };
  }, []);

  if (phase === "idle") return null;

  const cells = [];
  for (let y = 0; y < grid.r; y++) {
    for (let x = 0; x < grid.c; x++) {
      cells.push(
        <i
          key={`${x}-${y}`}
          className={(x + y) % 5 === 0 ? "wipe__cell wipe__cell--accent" : "wipe__cell"}
          style={{ animationDelay: `${(x + y) * STEP}ms` }}
        />,
      );
    }
  }

  return (
    <div
      className={`wipe wipe--${phase}`}
      aria-hidden="true"
      style={{
        gridTemplateColumns: `repeat(${grid.c}, 1fr)`,
        gridTemplateRows: `repeat(${grid.r}, 1fr)`,
        "--grow": `${GROW}ms`,
        "--wipe-accent": accent,
        "--pixel-cursor": pixelCursor(accent),
      } as CSSProperties}
    >
      {cells}
    </div>
  );
}
