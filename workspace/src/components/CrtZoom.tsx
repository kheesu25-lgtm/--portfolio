import { useEffect, useRef, useState } from "react";
import { CRT_H, CRT_W, drawCrtScreen, drawMacScreen } from "../assembly/crtScreenArt";

/**
 * 브라운관·아이맥 진입 연출 (8비트 도트 + 부드럽게 서서히):
 *  ① on   — 3D 화면 위에서 8비트 화면이 켜짐 (가로선이 세로로 부드럽게 펼쳐짐)
 *  ② show — 잠깐 머무름
 *  ③ grow — 도트는 그대로 둔 채(nearest-neighbor) 4:3 비율을 유지하며 서서히 커져 전체를 채움
 *  ④ out  — 본 화면(상세)으로 바뀌고, 도트 화면이 서서히 사라지며 원본이 나타남
 *
 * 노이즈·깜빡임·색 분리 같은 지지직거리는 질감은 쓰지 않습니다. 8비트 느낌은 도트 그림과 도트 그대로의 확대로 냅니다.
 */
export interface CrtZoomOptions {
  rect: { left: number; top: number; width: number; height: number };
  number: string;
  title: string;
  /** 도트로 줄여 그릴 오브젝트 이미지 주소 */
  sprite: string;
  /** 8비트 화면 그림 종류: crt(프로젝트 타이틀 화면) / mac(데스크톱 화면) */
  art?: "crt" | "mac";
}

type Phase = "on" | "show" | "grow" | "out";
type Starter = (o: CrtZoomOptions, go: () => void) => void;
let starter: Starter | null = null;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** go() 는 화면이 전체를 채운 순간에 실행됩니다. 연출을 쓸 수 없으면 즉시 실행합니다. */
export function startCrtZoom(o: CrtZoomOptions, go: () => void) {
  if (!starter || reducedMotion()) go();
  else starter(o, go);
}

const T_ON = 520; // 켜짐
const T_SHOW = 260; // 잠깐 머무름
const T_GROW = 950; // 서서히 확대
const T_OUT = 750; // 서서히 사라지며 원본이 드러남

export function CrtZoomHost() {
  const [state, setState] = useState<{ phase: Phase; opts: CrtZoomOptions } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    starter = (opts, go) => {
      setState({ phase: "on", opts });
      window.setTimeout(() => setState((s) => (s ? { ...s, phase: "show" } : s)), T_ON);
      // 확대가 완전히 끝난 뒤(transitionend)에 화면을 바꿉니다. 신호가 오지 않아도 안전하게 넘어가도록 보조 타이머를 둡니다.
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        go();
        setState((s) => (s ? { ...s, phase: "out" } : s));
        window.setTimeout(() => setState(null), T_OUT);
      };
      window.setTimeout(() => {
        setState((s) => (s ? { ...s, phase: "grow" } : s));
        boxRef.current?.addEventListener("transitionend", (e) => {
          if ((e as TransitionEvent).propertyName === "width") finish();
        });
        window.setTimeout(finish, T_GROW + 900);
      }, T_ON + T_SHOW);
    };
    return () => {
      starter = null;
    };
  }, []);

  // 8비트 화면은 낮은 해상도 캔버스에 한 번만 그립니다(움직임·노이즈 없음).
  const opts = state?.opts;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!opts || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    const paint = () => {
      if (opts.art === "mac") drawMacScreen(ctx);
      else drawCrtScreen(ctx, { number: opts.number, title: opts.title, sprite: img });
    };
    paint();
    img.onload = paint;
    img.src = opts.sprite;
    void document.fonts?.ready.then(paint);
  }, [opts]);

  if (!state) return null;
  const grown = state.phase === "grow" || state.phase === "out";
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const r = state.opts.rect;

  // 도트 화면은 항상 4:3 비율을 유지합니다(가로세로를 따로 늘리지 않음).
  // 시작: TV 화면 영역 안에 꼭 맞는 4:3 / 끝: 창 안에 꼭 맞는 4:3 (남는 공간은 남색 배경이 채움)
  const fw = Math.min(r.width, (r.height * CRT_W) / CRT_H);
  const fh = (fw * CRT_H) / CRT_W;
  const start = { left: r.left + (r.width - fw) / 2, top: r.top + (r.height - fh) / 2, width: fw, height: fh };
  const cw = Math.min(vw, (vh * CRT_W) / CRT_H);
  const ch = (cw * CRT_H) / CRT_W;
  const end = { left: (vw - cw) / 2, top: (vh - ch) / 2, width: cw, height: ch };

  const boxStyle = grown ? end : start;
  const backStyle = grown ? { left: 0, top: 0, width: vw, height: vh } : start;

  return (
    <div className={`crtz-root crtz-root--${state.phase}`} aria-hidden="true">
      <div className={`crtz__back crtz--${state.phase}`} style={backStyle} />
      <div ref={boxRef} className={`crtz crtz--${state.phase}`} style={boxStyle}>
        <canvas ref={canvasRef} width={CRT_W} height={CRT_H} />
      </div>
    </div>
  );
}
