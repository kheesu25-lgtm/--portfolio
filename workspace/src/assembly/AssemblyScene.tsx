import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { AssemblySpec } from "./types";
import PartMesh from "./PartMesh";
import CameraController from "./CameraController";
import { quantizeProgress } from "./AssemblyEngine";
import { CARTOON } from "./materials";
import { screenProbe } from "./screenProbe";

interface Props {
  spec: AssemblySpec;
  progressRef: MutableRefObject<number>;
  /** Quantised progress state; used only to wake the demand-driven render loop. */
  progress: number;
  reducedMotion: boolean;
}

/** 브라운관처럼 화면이 있는 오브젝트: 완성 상태의 화면 모서리를 카메라로 투영해 DOM 연출이 쓸 수 있게 합니다. */
function ScreenProbe({ spec }: { spec: AssemblySpec }) {
  const camera = useThree((st) => st.camera);
  const size = useThree((st) => st.size);
  useFrame(() => {
    const sc = spec.screen;
    if (!sc) return;
    const part = spec.parts.find((p) => p.id === sc.part);
    if (!part) return;
    camera.updateMatrixWorld();
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...part.assembledPosition),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...part.assembledRotation)),
      new THREE.Vector3(1, 1, 1),
    );
    const yaw = new THREE.Euler(0, spec.yaw, 0);
    screenProbe.quad = sc.quad.map((q) => {
      const v = new THREE.Vector3(...q).applyMatrix4(m).applyEuler(yaw).project(camera);
      return [(v.x * 0.5 + 0.5) * size.width, (-v.y * 0.5 + 0.5) * size.height] as [number, number];
    });
  });
  return null;
}

export default function AssemblyScene({ spec, progressRef, progress, reducedMotion }: Props) {
  const smooth = useRef(progressRef.current);
  const invalidate = useThree((s) => s.invalidate);
  const meshes = useMemo(() => spec.createMeshes?.(), [spec]);

  useEffect(() => () => {
    if (!meshes) return;
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    meshes.forEach((group) => group.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        materials.add(object.material);
      }
    }));
    materials.forEach((material) => {
      if (material instanceof THREE.MeshBasicMaterial && material.map) textures.add(material.map);
      material.dispose();
    });
    textures.forEach((texture) => texture.dispose());
  }, [meshes]);

  useEffect(() => {
    invalidate();
  }, [progress, invalidate]);

  // demand 렌더링에서는 환경맵·그림자 준비가 끝난 뒤 한 번 더 그려야 첫 화면이 비지 않습니다.
  useEffect(() => {
    // 셰이더 컴파일·환경맵 준비 시간 동안(약 6초) 주기적으로 다시 그립니다.
    const id = window.setInterval(invalidate, 250);
    const stop = window.setTimeout(() => window.clearInterval(id), 6000);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(stop);
    };
  }, [invalidate]);

  // Scrub smoothing (~0.5-1s). Renders only while the value is still converging.
  useFrame((_, dt) => {
    const target = reducedMotion ? quantizeProgress(spec.parts, progressRef.current) : progressRef.current;
    if (reducedMotion) smooth.current = target;
    else smooth.current = THREE.MathUtils.damp(smooth.current, target, 4.5, Math.min(dt, 0.05));
    if (Math.abs(smooth.current - target) > 0.0005) invalidate();
  });

  return (
    <>
      <CameraController config={spec.camera} />
      {spec.screen && <ScreenProbe spec={spec} />}
      <hemisphereLight args={CARTOON ? ["#FFFFFF", "#DCE3F3", 1.7] : ["#F2F4F8", "#A9AEBB", 0.5]} />
      <directionalLight
        position={[5, 8, 6]}
        intensity={CARTOON ? 0.9 : 3.2}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0008}
        shadow-normalBias={0.03}
        shadow-radius={2}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      {!CARTOON && <directionalLight position={[-6, 3, -3]} intensity={0.9} color="#9DB2E6" />}
      {/* 스튜디오 반사광: 금속·유리가 사진처럼 보이도록 소프트박스를 둡니다. */}
      {!CARTOON && (
      <Environment resolution={512} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 6, 4]} scale={[10, 4, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-7, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} color="#C9D4EE" />
        <Lightformer form="rect" intensity={1.6} position={[7, 1, -2]} rotation-y={-Math.PI / 2} scale={[8, 5, 1]} color="#EEF2FF" />
        <Lightformer form="ring" intensity={2.4} position={[0, 4, -6]} scale={5} color="#ffffff" />
      </Environment>
      )}
      <group rotation={[0, spec.yaw, 0]}>
        {spec.parts.map((part, index) => (
          <PartMesh key={part.id} part={part} smooth={smooth} mesh={meshes?.[index]} />
        ))}
      </group>
      <ContactShadows position={[0, spec.groundY ?? -0.02, 0]} opacity={CARTOON ? 0.35 : 0.6} scale={16} blur={2.6} far={4.5} resolution={1024} color="#2b3a67" />
    </>
  );
}
