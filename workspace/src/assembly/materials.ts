import * as THREE from "three";
import type { MaterialKind } from "./types";
import { CRT_H, CRT_W, drawCrtScreen, drawMacScreen } from "./crtScreenArt";

/** 기와 질감: 세로 줄(기와 골)과 겹침 음영을 캔버스로 생성합니다. */
function tileTexture(): THREE.CanvasTexture {
  const toon = typeof location === "undefined" || !new URLSearchParams(location.search).has("pbr");
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, toon ? "#8d9db8" : "#4a535b");
  grad.addColorStop(0.82, toon ? "#62718c" : "#2b3238");
  grad.addColorStop(1, toon ? "#3d4960" : "#171c20");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = toon ? "rgba(30,40,62,0.7)" : "rgba(10,14,18,0.75)";
  ctx.fillRect(0, 0, 5, 128);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fillRect(7, 0, 3, 128);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let tile: THREE.CanvasTexture | null = null;

/** 카툰 렌더링: ?pbr 을 주소에 붙이면 사실적(PBR) 재질로 돌아갑니다. */
export const CARTOON = typeof location === "undefined" || !new URLSearchParams(location.search).has("pbr");
/** 도트 모드: 주소에 ?pixel 을 붙이면 낮은 해상도로 그린 뒤 픽셀 그대로 확대합니다. 기본은 선명한 고해상도입니다. */
export const PIXELATE = typeof location !== "undefined" && new URLSearchParams(location.search).has("pixel");
export const OUTLINE_COLOR = "#232f4a";

/** 4단계 계단식 명암(셀 셰이딩) 그라디언트 */
let gradient: THREE.DataTexture | null = null;
function toonGradient(): THREE.DataTexture {
  if (!gradient) {
    const tones = [150, 200, 236, 255];
    const data = new Uint8Array(tones.length * 4);
    tones.forEach((v, i) => data.set([v, v, v, 255], i * 4));
    gradient = new THREE.DataTexture(data, tones.length, 1, THREE.RGBAFormat);
    gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
  }
  return gradient;
}

export function makeSolidMaterial(color: THREE.ColorRepresentation): PartMaterial {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.65 });
  return CARTOON ? toToon(material) : material;
}

/** PBR 재질을 같은 색의 툰 재질로 바꿉니다. 금속은 환경 반사가 없으므로 밝게 보정합니다. */
function toToon(src: THREE.MeshStandardMaterial): THREE.MeshToonMaterial {
  const color = src.color.clone();
  const metal = src.metalness ?? 0;
  if (metal > 0.6) color.lerp(new THREE.Color("#ffffff"), 0.12);
  // 채도를 살짝 올려 장난감 같은 색감을 만듭니다.
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  color.setHSL(hsl.h, hsl.s > 0.08 ? Math.min(1, hsl.s * 1.4 + 0.05) : hsl.s, Math.min(0.93, hsl.l * 1.08 + (hsl.l > 0.3 ? 0.03 : 0)));
  const toon = new THREE.MeshToonMaterial({
    color,
    map: src.map,
    gradientMap: toonGradient(),
    emissive: src.emissive.clone(),
    emissiveIntensity: src.emissiveIntensity,
    transparent: src.transparent,
    opacity: src.opacity,
    side: src.side,
  });
  src.dispose();
  return toon;
}

/** Kinds that carry their own emissive look and must not be tinted by the active-part highlight. */
export const SELF_LIT: ReadonlySet<MaterialKind> = new Set(["screen", "lcd", "hanji", "crtScreen", "macScreen"]);

function makePbr(kind: MaterialKind): THREE.MeshStandardMaterial {
  const base = { side: THREE.DoubleSide } as const;
  switch (kind) {
    case "silver": // 브러시드 알루미늄
      return new THREE.MeshStandardMaterial({ ...base, color: "#C9D0DA", metalness: 0.9, roughness: 0.34 });
    case "chrome":
      return new THREE.MeshStandardMaterial({ ...base, color: "#E3E8EF", metalness: 1, roughness: 0.12 });
    case "disc": // CD 반사면
      return new THREE.MeshStandardMaterial({ ...base, color: "#D8DEE8", metalness: 1, roughness: 0.18 });
    case "blue": // 푸른 반투명 플라스틱
      return new THREE.MeshPhysicalMaterial({
        ...base, color: "#2E5BDB", metalness: 0, roughness: 0.14, transparent: true, opacity: 0.78,
        clearcoat: 1, clearcoatRoughness: 0.08,
      });
    case "cobalt":
      return new THREE.MeshStandardMaterial({ ...base, color: "#1B44B5", metalness: 0.15, roughness: 0.25, opacity: 0.92, transparent: true });
    case "graphite":
      return new THREE.MeshStandardMaterial({ ...base, color: "#1F2530", metalness: 0.35, roughness: 0.5 });
    case "rubber":
      return new THREE.MeshStandardMaterial({ ...base, color: "#15181d", metalness: 0, roughness: 0.85 });
    case "pcb":
      return new THREE.MeshStandardMaterial({ ...base, color: "#1F5A8E", metalness: 0.2, roughness: 0.5 });
    case "glass":
      return new THREE.MeshPhysicalMaterial({
        ...base, color: "#BFD3F5", metalness: 0, roughness: 0.05, opacity: 0.32, transparent: true, clearcoat: 1,
      });
    case "lcd":
      return new THREE.MeshStandardMaterial({ ...base, color: "#A9BEA2", emissive: "#7FA070", emissiveIntensity: 0.35, roughness: 0.3 });
    case "screen":
      return new THREE.MeshStandardMaterial({ ...base, color: "#0D1A2E", emissive: "#3B6BF0", emissiveIntensity: 0.7, roughness: 0.2 });
    case "ice":
      return new THREE.MeshStandardMaterial({ ...base, color: "#EEF2F8", metalness: 0.05, roughness: 0.65 });
    // 말랑한 매트 플라스틱 계열(장난감 컨트롤러용): 금속 없이 거칠기만 다르게
    case "toyWhite":
      return new THREE.MeshStandardMaterial({ ...base, color: "#F3F5FB", metalness: 0, roughness: 0.75 });
    case "toyBlue":
      return new THREE.MeshStandardMaterial({ ...base, color: "#4F7DFF", metalness: 0, roughness: 0.6 });
    case "toyNavy":
      return new THREE.MeshStandardMaterial({ ...base, color: "#2E3B6B", metalness: 0, roughness: 0.7 });
    case "glassBlue": // 푸른 반투명 플라스틱(속이 비침): 외곽선은 유지되도록 0.62
      return new THREE.MeshPhysicalMaterial({ ...base, color: "#5A86FF", metalness: 0, roughness: 0.2, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.1 });
    case "macScreen":
    case "crtScreen": // 실제 재질은 makeMaterial 에서 따로 만듭니다(캔버스 텍스처)
      return new THREE.MeshStandardMaterial({ ...base, color: "#17224d" });
    case "toySilver": // 은색 플라스틱(광택 없는 매트 은색)
      return new THREE.MeshStandardMaterial({ ...base, color: "#CBD1DB", metalness: 0, roughness: 0.55 });
    case "toyYellow":
      return new THREE.MeshStandardMaterial({ ...base, color: "#FFCF3F", metalness: 0, roughness: 0.6 });
    case "paint": // 기체 도장 (흰색 유광)
      return new THREE.MeshPhysicalMaterial({ ...base, color: "#FFFFFF", metalness: 0.02, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
    case "livery": // 항공사 포인트 색
      return new THREE.MeshPhysicalMaterial({ ...base, color: "#1B44B5", metalness: 0.1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
    case "darkglass": // 창문·조종석 유리
      return new THREE.MeshStandardMaterial({ ...base, color: "#10151C", metalness: 0.7, roughness: 0.08 });
    case "stone": // 화강암 기단
      return new THREE.MeshStandardMaterial({ ...base, color: "#A5AEB6", metalness: 0, roughness: 0.92 });
    case "wood": // 어두운 목재
      return new THREE.MeshStandardMaterial({ ...base, color: "#5B4538", metalness: 0, roughness: 0.62 });
    case "plaster": // 회벽
      return new THREE.MeshStandardMaterial({ ...base, color: "#E6E1D6", metalness: 0, roughness: 0.95 });
    case "hanji": // 한지: 빛이 비치는 반투명 종이
      return new THREE.MeshStandardMaterial({
        ...base, color: "#F4F0E4", emissive: "#EFE6CF", emissiveIntensity: 0.28, roughness: 0.9, transparent: true, opacity: 0.96,
      });
    case "tile": {
      tile ??= tileTexture();
      return new THREE.MeshStandardMaterial({ ...base, color: "#ffffff", map: tile, metalness: 0.1, roughness: 0.55 });
    }
  }
}

export type PartMaterial = THREE.MeshStandardMaterial | THREE.MeshToonMaterial | THREE.MeshBasicMaterial;

/** 브라운관 화면: 8비트 도트 그림을 그린 캔버스 텍스처(빛을 받지 않는 발광 재질) */
function screenMaterial(kind: "crtScreen" | "macScreen"): THREE.MeshBasicMaterial {
  const canvas = document.createElement("canvas");
  canvas.width = CRT_W;
  canvas.height = CRT_H;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const paint = () => {
    if (kind === "macScreen") drawMacScreen(ctx);
    else drawCrtScreen(ctx, { title: "OBJECT IN PROGRESS", number: "05" });
    tex.needsUpdate = true;
  };
  paint();
  // 폰트가 늦게 로드돼도 다시 그립니다.
  void document.fonts?.ready.then(paint);
  return new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false });
}

export function makeMaterial(kind: MaterialKind): PartMaterial {
  if (kind === "crtScreen" || kind === "macScreen") return screenMaterial(kind);
  const pbr = makePbr(kind);
  return CARTOON ? toToon(pbr) : pbr;
}
