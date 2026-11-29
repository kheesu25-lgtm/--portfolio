import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CameraConfig } from "./types";

export const FRAME_SHIFT_Y = 0.07;

/** Fixed camera: position and target never change. Only the viewport adjusts (narrow screens pull back). */
export default function CameraController({ config }: { config: CameraConfig }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const aspect = size.width / size.height;
    // 세로로 좁으면 가로가, 가로로 넓으면 세로가 잘리므로 양쪽 모두 뒤로 물러납니다.
    const pullBack = aspect < 1 ? 1 + (1 - aspect) * 0.55 : aspect > 1.3 ? 1 + (aspect - 1.3) * 0.4 : 1;
    const [x, y, z] = config.position;
    const [tx, ty, tz] = config.target;
    camera.position.set(tx + (x - tx) * pullBack, ty + (y - ty) * pullBack, tz + (z - tz) * pullBack);
    camera.fov = config.fov;
    camera.lookAt(tx, ty, tz);
    // 화면 중앙보다 약간 아래에 오브젝트가 놓이도록 시야를 위로 옮깁니다 (전체의 약 7%).
    camera.setViewOffset(size.width, size.height, 0, -size.height * FRAME_SHIFT_Y, size.width, size.height);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, config, size.width, size.height, invalidate]);

  return null;
}
