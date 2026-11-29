/**
 * 8비트 브라운관 화면 그림: 낮은 해상도 캔버스에 도트로 그립니다.
 * 3D 화면 텍스처와 상세 진입 연출(CrtZoom) 이 같은 그림을 씁니다.
 */
export interface CrtArt {
  number?: string;
  title?: string;
  /** 도트로 줄여 그릴 오브젝트 이미지 (선택) */
  sprite?: HTMLImageElement | null;
}

const NAVY = "#17224d";
const NAVY2 = "#1d2b61";
const BLUE = "#3b6bf0";
const YELLOW = "#ffcf3f";
const WHITE = "#f3f5fb";

export const CRT_W = 160;
export const CRT_H = 120;

export function drawCrtScreen(ctx: CanvasRenderingContext2D, art: CrtArt = {}) {
  const W = CRT_W;
  const H = CRT_H;
  ctx.imageSmoothingEnabled = false;
  // 배경: 체크 무늬
  for (let y = 0; y < H; y += 4) {
    for (let x = 0; x < W; x += 4) {
      ctx.fillStyle = ((x + y) / 4) % 2 === 0 ? NAVY : NAVY2;
      ctx.fillRect(x, y, 4, 4);
    }
  }
  // 테두리 프레임
  ctx.fillStyle = BLUE;
  ctx.fillRect(4, 4, W - 8, 2);
  ctx.fillRect(4, H - 6, W - 8, 2);
  ctx.fillRect(4, 4, 2, H - 8);
  ctx.fillRect(W - 6, 4, 2, H - 8);
  // 별 도트
  ctx.fillStyle = YELLOW;
  [[18, 20], [138, 16], [30, 96], [128, 90], [90, 24]].forEach(([x, y]) => ctx.fillRect(x, y, 2, 2));

  ctx.fillStyle = WHITE;
  ctx.textBaseline = "top";
  ctx.font = "8px Galmuri9, monospace";
  ctx.fillText(`PROJECT ${art.number ?? "--"}`, 12, 12);
  ctx.font = "11px Galmuri11, monospace";
  const title = art.title ?? "OBJECT IN PROGRESS";
  // 제목은 두 줄까지 단순 줄바꿈
  const words = title.split(" ");
  let line = "";
  let y = 26;
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > W - 28 && line) {
      ctx.fillText(line, 12, y);
      line = w;
      y += 13;
    } else line = next;
  }
  ctx.fillText(line, 12, y);

  // 오브젝트 스프라이트(도트로 축소)
  if (art.sprite && art.sprite.complete && art.sprite.naturalWidth > 0) {
    const sw = 72;
    const sh = Math.round((sw * art.sprite.naturalHeight) / art.sprite.naturalWidth);
    ctx.drawImage(art.sprite, W - sw - 10, H - sh - 24, sw, sh);
  }

  ctx.fillStyle = YELLOW;
  ctx.font = "8px Galmuri9, monospace";
  ctx.fillText("▶ PRESS START", 12, H - 16);
}

/** 아이맥 화면: 8비트 데스크톱 (메뉴 막대 + 창 + 폴더 아이콘). 특정 브랜드 로고는 쓰지 않습니다. */
export function drawMacScreen(ctx: CanvasRenderingContext2D) {
  const W = CRT_W;
  const H = CRT_H;
  ctx.imageSmoothingEnabled = false;
  // 바탕: 파란 체크
  for (let y = 0; y < H; y += 4) {
    for (let x = 0; x < W; x += 4) {
      ctx.fillStyle = ((x + y) / 4) % 2 === 0 ? "#2a5ad6" : "#3b6bf0";
      ctx.fillRect(x, y, 4, 4);
    }
  }
  // 메뉴 막대
  ctx.fillStyle = WHITE;
  ctx.fillRect(0, 0, W, 10);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 10, W, 1);
  ctx.fillRect(4, 3, 4, 4);
  ctx.fillRect(14, 4, 14, 2);
  ctx.fillRect(34, 4, 10, 2);
  ctx.fillRect(50, 4, 12, 2);
  // 창
  ctx.fillStyle = NAVY;
  ctx.fillRect(22, 24, 116, 72);
  ctx.fillStyle = WHITE;
  ctx.fillRect(24, 26, 112, 68);
  // 타이틀 막대(줄무늬)
  for (let y = 26; y < 38; y += 2) {
    ctx.fillStyle = y % 4 === 2 ? NAVY : "#cfd6ea";
    ctx.fillRect(24, y, 112, 1);
  }
  ctx.fillStyle = WHITE;
  ctx.fillRect(58, 28, 44, 8);
  ctx.fillStyle = NAVY;
  ctx.font = "8px Galmuri9, monospace";
  ctx.textBaseline = "top";
  ctx.fillText("MY WORK", 62, 28);
  // 폴더 아이콘 3개
  [[34, 46], [66, 46], [98, 46]].forEach(([x, y], i) => {
    ctx.fillStyle = [YELLOW, BLUE, "#e86a6a"][i];
    ctx.fillRect(x, y, 22, 16);
    ctx.fillRect(x, y - 3, 9, 3);
    ctx.fillStyle = NAVY;
    ctx.fillRect(x, y + 17, 22, 1);
  });
  ctx.fillStyle = NAVY;
  ctx.font = "8px Galmuri9, monospace";
  ctx.fillText("01", 40, 68);
  ctx.fillText("02", 72, 68);
  ctx.fillText("03", 104, 68);
  // 커서 화살표
  ctx.fillStyle = NAVY;
  ctx.fillRect(110, 78, 2, 10);
  ctx.fillRect(112, 80, 2, 6);
  ctx.fillRect(114, 82, 2, 2);
}
