import { useEffect, useSyncExternalStore } from "react";
import { isMuted, setMuted, sfx, subscribeMute, unlockAudio } from "../audio/sfx";

const HOVER_SEL = "a, button, .index__item";
// 각자 전용 효과음을 가진 요소는 전역 클릭음에서 제외합니다.
const OWN_SOUND_SEL = ".index__item, .index__preview, .story__enter, .btn--solid, .sound-toggle";

/** 링크·버튼 호버/클릭 효과음을 이벤트 위임으로 한 번에 붙입니다. */
export function SoundHost() {
  useEffect(() => {
    const stopUnlock = unlockAudio();
    let last: Element | null = null;
    const over = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(HOVER_SEL) ?? null;
      if (el && el !== last && !el.closest(".sound-toggle")) sfx.hover();
      last = el;
    };
    const click = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a, button");
      if (el && !el.matches(OWN_SOUND_SEL)) sfx.click();
    };
    document.addEventListener("mouseover", over);
    document.addEventListener("click", click);
    return () => {
      stopUnlock();
      document.removeEventListener("mouseover", over);
      document.removeEventListener("click", click);
    };
  }, []);
  return null;
}

/** 헤더의 소리 켜기/끄기 버튼 */
export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMute, isMuted, isMuted);
  return (
    <button
      type="button"
      className="nav__link sound-toggle tech"
      aria-pressed={!muted}
      aria-label={muted ? "효과음 켜기" : "효과음 끄기"}
      onClick={() => { const next = !muted; setMuted(next); if (!next) sfx.on(); }}
    >
      {muted ? "♪ SOUND OFF" : "♪ SOUND ON"}
    </button>
  );
}
