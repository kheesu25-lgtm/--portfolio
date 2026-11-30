import { useEffect, useState } from "react";
import type { PartSpec } from "./types";

interface Props {
  className: string;
  progress: number;
  parts: PartSpec[];
  partIndex: number;
  completeText: string;
}

export function AssemblyScrollHint({ progress }: { progress: number }) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (progress > 0) setStarted(true);
  }, [progress]);

  return (
    <p className="tech assembly-caption__hint" style={{ visibility: started || progress > 0 ? "hidden" : "visible" }}>
      <span className="assembly-caption__mouse" aria-hidden="true" />
      <span className="assembly-caption__desktop">스크롤하면 부품이 조립됩니다.</span>
      <span className="assembly-caption__touch">위로 쓸어 올리면 부품이 조립됩니다.</span>
    </p>
  );
}

export default function AssemblyCaption({ className, progress, parts, partIndex, completeText }: Props) {
  const part = parts[partIndex];
  return (
    <p className={`tech ${className}`} aria-live="polite">
      {progress === 0 ? null : part ? (
        <span>{partIndex + 1} / {parts.length} · {part.name}</span>
      ) : (
        <span className="pop">{completeText}</span>
      )}
    </p>
  );
}
