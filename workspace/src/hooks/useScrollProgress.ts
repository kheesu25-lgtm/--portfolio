import { useEffect, useRef, useState, type RefObject } from "react";
import { clamp01 } from "../assembly/AssemblyEngine";

/**
 * Normalised progress (0-1) of native document scrolling through an element.
 * No wheel/touch hijacking and no pinning: the element is simply tall and its content is position: sticky.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total <= 0 ? 0 : clamp01(-r.top / total);
      progressRef.current = p;
      setProgress((prev) => (Math.abs(prev - p) > 0.002 ? p : prev));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);

  /** Scroll the page so this element sits at the given progress. */
  const scrollToProgress = (p: number) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top + total * p, behavior: reduce ? "auto" : "smooth" });
  };

  return { progressRef, progress, scrollToProgress };
}
