import { useMemo, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { CameraConfig } from "./types";

/** Keep the authored angle and center every model in the same square viewing area. */
export default function CameraController({ config, model, shadow }: {
  config: CameraConfig;
  model: RefObject<THREE.Group | null>;
  shadow: RefObject<THREE.Mesh | null>;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const fit = useMemo(() => {
    const position = new THREE.Vector3(...config.position);
    const target = new THREE.Vector3(...config.target);
    return {
      position, target,
      backward: position.clone().sub(target).normalize(),
      footprint: new THREE.Box3(),
      viewBounds: new THREE.Box3(),
      points: [] as THREE.Vector3[],
      corner: new THREE.Vector3(),
      offset: new THREE.Vector3(),
    };
  }, [config]);

  useFrame(({ size }) => {
    if (!model.current || !size.width || !size.height) return;
    const { position, target, backward, footprint, viewBounds, points, corner, offset } = fit;
    camera.aspect = size.width / size.height;
    camera.fov = config.fov;
    camera.position.copy(position);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    model.current.updateWorldMatrix(true, false);
    footprint.makeEmpty();
    viewBounds.makeEmpty();

    let count = 0;
    const includePoint = (point: THREE.Vector3) => {
      const entry = (points[count] ??= new THREE.Vector3());
      entry.copy(point).applyMatrix4(camera.matrixWorldInverse);
      count++;
      return entry;
    };
    for (const part of model.current.children) {
      if (!part.visible) continue;
      const bounds = part.userData.bounds as THREE.Box3 | undefined;
      if (!bounds || bounds.isEmpty()) continue;
      part.updateWorldMatrix(false, false);
      for (let i = 0; i < 8; i++) {
        corner.set(
          i & 1 ? bounds.max.x : bounds.min.x,
          i & 2 ? bounds.max.y : bounds.min.y,
          i & 4 ? bounds.max.z : bounds.min.z,
        ).applyMatrix4(part.matrixWorld);
        footprint.expandByPoint(corner);
        viewBounds.expandByPoint(includePoint(corner));
      }
    }
    if (viewBounds.isEmpty()) return;
    if (shadow.current && !footprint.isEmpty()) {
      const floor = shadow.current;
      const { min, max } = footprint;
      floor.position.x = (min.x + max.x) / 2;
      floor.position.z = (min.z + max.z) / 2;
      floor.scale.set(Math.max(1.2, (max.x - min.x) * 1.12), Math.max(1.2, (max.z - min.z) * 1.04), 1);
      // The shader fades to zero at the edge of this ellipse.
      for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4;
        includePoint(corner.set(
          floor.position.x + Math.cos(angle) * floor.scale.x / 2,
          floor.position.y,
          floor.position.z + Math.sin(angle) * floor.scale.y / 2,
        ));
      }
    }
    const centerX = (viewBounds.min.x + viewBounds.max.x) / 2;
    const centerY = (viewBounds.min.y + viewBounds.max.y) / 2;
    const square = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 0.82 * Math.min(1, camera.aspect);
    let retreat = -Infinity;
    for (let i = 0; i < count; i++) {
      const point = points[i];
      retreat = Math.max(retreat, point.z + Math.max(
        Math.abs(point.x - centerX) / square,
        Math.abs(point.y - centerY) / square,
        camera.near * 2,
      ));
    }
    offset.set(centerX, centerY, 0).applyQuaternion(camera.quaternion);
    camera.position.add(offset).addScaledVector(backward, retreat);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
  });

  return null;
}
