import type { AssemblySpec } from "./types";
import { evaluatePart, partRadius } from "./AssemblyEngine";

interface Props {
  spec: AssemblySpec;
  progress: number;
  /** "loading" shows a minimal indicator; "static" is the WebGL-failure state. */
  state: "loading" | "static";
}

/** Static SVG object view. It reads the same part data as the 3D scene, so it still reflects progress. */
export default function AssemblyFallback({ spec, progress, state }: Props) {
  const sorted = [...spec.parts].sort((a, b) => a.assembledPosition[1] - b.assembledPosition[1]);
  const scale = 52;
  const cy = 190;

  return (
    <div className="fallback" role="img" aria-label="조립 중인 오브젝트의 정지 화면">
      <svg viewBox="0 0 400 380" className="fallback__svg">
        <line x1="200" y1="20" x2="200" y2="360" className="fallback__axis" />
        {sorted.map((part) => {
          const s = evaluatePart(part, progress);
          const y = cy - s.position[1] * scale;
          const rx = partRadius(part) * scale * 0.9;
          return (
            <g key={part.id} opacity={Math.max(0.15, s.opacity)}>
              <ellipse cx={200} cy={y} rx={rx} ry={rx * 0.28} className={s.active ? "fallback__part is-active" : "fallback__part"} />
              <text x={200 + rx + 10} y={y + 3} className="fallback__label">
                {part.name.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="fallback__note tech">
        {state === "loading" ? "모델 불러오는 중…" : "3D 미리보기를 사용할 수 없음 — 정지 이미지"}
      </p>
    </div>
  );
}
