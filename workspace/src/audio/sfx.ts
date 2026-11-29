/**
 * 8비트 효과음 — 파일 없이 WebAudio 로 즉석 합성합니다(사각파·삼각파·노이즈).
 * 브라우저 정책상 첫 클릭/키 입력 전에는 소리가 나지 않습니다.
 */
const KEY = "oip-sound";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let muted = false;
try { muted = localStorage.getItem(KEY) === "off"; } catch { /* 저장소를 못 쓰는 환경 */ }

const listeners = new Set<() => void>();
export const isMuted = () => muted;
export const subscribeMute = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export function setMuted(v: boolean) {
  muted = v;
  try { localStorage.setItem(KEY, v ? "off" : "on"); } catch { /* ignore */ }
  listeners.forEach((f) => f());
}

function audio() {
  if (muted || typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx.state === "closed" ? null : { c: ctx, out: master! };
}

/** 첫 사용자 입력에서 오디오를 깨워 둡니다. */
export function unlockAudio() {
  const once = () => { audio(); window.removeEventListener("pointerdown", once); window.removeEventListener("keydown", once); };
  window.addEventListener("pointerdown", once);
  window.addEventListener("keydown", once);
}

type Wave = "square" | "triangle" | "sawtooth";

/** 한 음: 주파수(필요하면 f2 까지 미끄러짐), 길이(초), 시작 지연(초). */
function tone(freq: number, dur: number, opts: { at?: number; wave?: Wave; vol?: number; f2?: number } = {}) {
  const a = audio();
  if (!a) return;
  const { c, out } = a;
  const t0 = c.currentTime + (opts.at ?? 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.wave ?? "square";
  osc.frequency.setValueAtTime(freq, t0);
  if (opts.f2) osc.frequency.exponentialRampToValueAtTime(opts.f2, t0 + dur);
  const v = opts.vol ?? 1;
  // 8bit 느낌: 즉시 켜지고(어택 없음) 뒤쪽에서 짧게 꺼집니다.
  g.gain.setValueAtTime(v, t0);
  g.gain.setValueAtTime(v, t0 + dur * 0.7);
  g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(out);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur: number, opts: { at?: number; vol?: number } = {}) {
  const a = audio();
  if (!a) return;
  const { c, out } = a;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    // 낮은 해상도로 샘플을 끊어 거친 8bit 노이즈로 만듭니다.
    for (let i = 0; i < d.length; i += 6) { const r = Math.random() * 2 - 1; for (let k = 0; k < 6 && i + k < d.length; k++) d[i + k] = r; }
  }
  const t0 = c.currentTime + (opts.at ?? 0);
  const src = c.createBufferSource();
  const g = c.createGain();
  src.buffer = noiseBuf;
  g.gain.setValueAtTime(opts.vol ?? 0.6, t0);
  g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  src.connect(g).connect(out);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

// 음계(C 장조 펜타토닉 위주)
const N = { C4: 262, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, C6: 1047, E6: 1319 };

let lastHover = 0;
let lastLand = 0;

export const sfx = {
  /** 목록·버튼에 마우스를 올릴 때 */
  hover() {
    const now = performance.now();
    if (now - lastHover < 70) return;
    lastHover = now;
    tone(N.A5, 0.035, { vol: 0.35 });
  },
  /** 일반 버튼 클릭 */
  click() {
    tone(N.E5, 0.05);
    tone(N.A5, 0.08, { at: 0.05 });
  },
  /** 프로젝트 선택·상세 진입 확정 */
  select() {
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, 0.07, { at: i * 0.06 }));
  },
  /** 통통 튀기 */
  bounce() {
    tone(280, 0.12, { f2: 620, wave: "triangle", vol: 0.9 });
    tone(340, 0.12, { f2: 760, wave: "triangle", vol: 0.8, at: 0.14 });
  },
  /** 반짝이 */
  sparkle() {
    [N.E6, N.C6, N.G5, N.E6, N.C6].forEach((f, i) => tone(f, 0.04, { at: i * 0.045, vol: 0.45 }));
  },
  /** 부품이 제자리에 딱 들어갈 때. index 가 클수록 음이 올라갑니다. */
  land(index = 0) {
    const now = performance.now();
    if (now - lastLand < 90) return;
    lastLand = now;
    const scale = [N.C4, N.E4, N.G4, N.A4, N.C5, N.D5, N.E5, N.G5];
    const f = scale[index % scale.length];
    noise(0.04, { vol: 0.35 });
    tone(f, 0.09, { wave: "square", vol: 0.7 });
    tone(f * 2, 0.06, { at: 0.07, vol: 0.4 });
  },
  /** 스크롤을 되돌려 부품이 분리될 때 */
  undo(index = 0) {
    const now = performance.now();
    if (now - lastLand < 90) return;
    lastLand = now;
    tone(N.G4 - index * 6, 0.08, { f2: 150, wave: "triangle", vol: 0.7 });
  },
  /** 오브젝트 완성 팡파르 */
  complete() {
    const seq: [number, number, number][] = [[N.C5, 0, 0.09], [N.E5, 0.09, 0.09], [N.G5, 0.18, 0.09], [N.C6, 0.27, 0.09], [N.G5, 0.4, 0.09], [N.C6, 0.49, 0.3]];
    seq.forEach(([f, at, d]) => tone(f, d, { at }));
    tone(N.C4, 0.5, { at: 0.27, wave: "triangle", vol: 0.8 });
  },
  /** 블록 전환이 덮이는 동안(총 길이 ms) 올라가는 소리 */
  wipeCover(ms: number) {
    const d = ms / 1000;
    tone(180, d, { f2: 1400, wave: "square", vol: 0.3 });
  },
  /** 블록 전환이 걷히는 동안 내려가는 소리 */
  wipeReveal(ms: number) {
    const d = ms / 1000;
    tone(1400, d, { f2: 200, wave: "square", vol: 0.3 });
    tone(N.C6, 0.06, { at: d, vol: 0.4 });
  },
  /** 소리 켤 때 확인음 */
  on() {
    tone(N.C5, 0.06);
    tone(N.G5, 0.1, { at: 0.06 });
  },
};
