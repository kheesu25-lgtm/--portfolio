import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MaterialKind, PartSpec } from "./types";
import { evaluatePart } from "./AssemblyEngine";
import { makeGeometry } from "./geometry";
import { Outlines } from "@react-three/drei";
import { CARTOON, OUTLINE_COLOR, PIXELATE, makeMaterial, SELF_LIT, type PartMaterial } from "./materials";

interface Props {
  part: PartSpec;
  mesh?: THREE.Group;
  /** Damped progress shared by every part so the whole object moves as one system. */
  smooth: MutableRefObject<number>;
}

export default function PartMesh({ part, smooth, mesh }: Props) {
  const group = useRef<THREE.Group>(null);

  const built = useMemo(() => {
    // 부품당 재질 종류별로 하나만 만들어 공유합니다 (격자창처럼 디테일이 많아도 가볍게).
    const mats = new Map<MaterialKind, PartMaterial>();
    const mat = (k: MaterialKind) => {
      let m = mats.get(k);
      if (!m) mats.set(k, (m = makeMaterial(k)));
      return m;
    };
    const items: {
      geo: THREE.BufferGeometry;
      mat: THREE.Material;
      pos?: [number, number, number];
      rot?: [number, number, number];
      matrix?: THREE.Matrix4;
      renderOrder?: number;
      shadow: boolean;
    }[] = [];
    if (part.geo) items.push({ geo: makeGeometry(part.geo), mat: mat(part.material), shadow: part.material !== "glass" });
    for (const d of part.details ?? []) {
      items.push({ geo: makeGeometry(d.geo), mat: mat(d.material), pos: d.position, rot: d.rotation, shadow: d.material !== "glass" && d.material !== "hanji" });
    }
    mesh?.updateMatrixWorld(true);
    mesh?.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || Array.isArray(object.material)) return;
      items.push({
        geo: object.geometry,
        mat: object.material,
        matrix: object.matrixWorld.clone(),
        renderOrder: object.renderOrder,
        shadow: !object.material.transparent && !(object.material instanceof THREE.MeshBasicMaterial),
      });
    });
    // 너무 작은 디테일(창틀 살대 등)은 외곽선이 오히려 뭉개져 생략합니다.
    const bounds = new THREE.Box3();
    const box = new THREE.Box3();
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const rotation = new THREE.Euler();
    const scale = new THREE.Vector3(1, 1, 1);
    const outlined = items.map((it) => {
      it.geo.computeBoundingBox();
      position.set(...(it.pos ?? [0, 0, 0]));
      rotation.set(...(it.rot ?? [0, 0, 0]));
      matrix.compose(position, quaternion.setFromEuler(rotation), scale);
      if (it.geo.boundingBox) bounds.union(box.copy(it.geo.boundingBox).applyMatrix4(it.matrix ?? matrix));
      it.geo.computeBoundingSphere();
      return CARTOON && (it.geo.boundingSphere?.radius ?? 0) > 0.07 && it.mat.opacity > 0.6
        && !(it.matrix && it.mat instanceof THREE.MeshBasicMaterial);
    });
    return { items, outlined, mats: [...mats.entries()], userData: { bounds } };
  }, [part, mesh]);

  // Dispose unused geometries and materials.
  useEffect(
    () => () => {
      built.items.forEach((i) => { if (!i.matrix) i.geo.dispose(); });
      built.mats.forEach(([, m]) => m.dispose());
    },
    [built],
  );

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const s = evaluatePart(part, smooth.current);
    g.position.set(...s.position);
    g.rotation.set(...s.rotation);
    g.scale.set(...s.scale);
    g.visible = s.opacity > 0.01;

    for (const [kind, m] of built.mats) {
      const baseOpacity = (m.userData.baseOpacity ??= m.opacity as number) as number;
      m.opacity = baseOpacity * s.opacity;
      m.transparent = baseOpacity < 1 || s.opacity < 1;
      // 지금 설명 중인 부품만 은은하게 강조합니다.
      if (!SELF_LIT.has(kind) && "emissive" in m) {
        m.emissive.set(s.active ? "#3B6BF0" : "#000000");
        m.emissiveIntensity = s.active ? 0.1 : 0;
      }
    }
  }, -1);

  return (
    <group ref={group} name={part.node} userData={built.userData}>
      {built.items.map((it, i) => (
        <mesh
          key={i}
          geometry={it.geo}
          material={it.mat}
          position={it.pos}
          rotation={it.rot}
          matrix={it.matrix}
          matrixAutoUpdate={!it.matrix}
          renderOrder={it.renderOrder ?? 0}
          castShadow={it.shadow}
          receiveShadow
        >
          {built.outlined[i] && <Outlines thickness={PIXELATE ? 1.6 : 3} color={OUTLINE_COLOR} />}
        </mesh>
      ))}
    </group>
  );
}
