import * as THREE from "three";
import { makeGeometry } from "../assembly/geometry";
import { makeSolidMaterial } from "../assembly/materials";
import type { AssemblySpec, PartSpec, Vec3 } from "../assembly/types";

const stages: { id: string; name: string; description: string; offset: Vec3 }[] = [
  { id: "base", name: "본체 · 견적 조건", description: "쓰려는 프로그램과 예산을 말하거나 입력해 추천의 기준을 정합니다.", offset: [-1.6, -.45, -.45] },
  { id: "tube", name: "브라운관 · 후보 검색", description: "입력한 조건에 맞춰 카탈로그에서 노트북과 PC 부품 후보를 찾습니다.", offset: [.2, 1.45, -.95] },
  { id: "bezel", name: "전면 커버 · A2UI", description: "추천 결과가 녹색 CRT 화면의 카드와 비교표로 나타납니다.", offset: [1.6, .7, 1] },
  { id: "mouse", name: "유선 마우스 · 견적 조정", description: "부품을 바꾸며 호환성과 총액 차이를 확인합니다.", offset: [1.05, .45, .9] },
];

function createTerminalMeshes() {
  const [base, tube, bezel, mouse] = stages.map(() => new THREE.Group());
  const cream = makeSolidMaterial(0xe5d9bd);
  const ivory = makeSolidMaterial(0xf5ead3);
  const seam = makeSolidMaterial(0x998c75);
  const shadow = makeSolidMaterial(0x4b5147);
  const glass = makeSolidMaterial(0x192b24);
  const phosphor = new THREE.MeshBasicMaterial({ color: 0x9bff68 });
  const red = makeSolidMaterial(0xc36754);

  function block(parent: THREE.Group, size: Vec3, radius: number, material: THREE.Material, position: Vec3) {
    const mesh = new THREE.Mesh(makeGeometry({ type: "rbox", size, radius }), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  block(base, [3.36, .63, 2.48], .14, cream, [0, .36, -.1]);
  block(base, [3.30, .06, 2.42], .025, seam, [0, .16, -.1]);
  block(base, [2.57, .18, 1.79], .08, ivory, [0, .75, -.13]);
  block(base, [1.03, .23, .09], .035, ivory, [.75, .42, 1.15]);
  block(base, [.83, .078, .035], .012, shadow, [.75, .44, 1.20]);
  block(base, [.14, .055, .036], .015, red, [1.06, .38, 1.21]);
  for (const x of [-1.24, -1.06, -.88]) {
    block(base, [.075, .19, .028], .02, seam, [x, .4, 1.15]);
  }
  block(base, [.095, .062, .035], .02, phosphor, [-1.28, .23, 1.15]);

  block(tube, [2.42, 1.76, 1.35], .27, cream, [0, 1.76, -.51]);
  block(tube, [2.56, 1.91, .56], .24, seam, [0, 1.77, .06]);
  for (const x of [-.72, -.48, -.24, 0, .24, .48, .72]) {
    block(tube, [.09, .042, .48], .017, seam, [x, 2.64, -.66]);
  }
  block(bezel, [2.64, 1.99, .48], .24, ivory, [0, 1.78, .36]);
  block(bezel, [2.13, 1.49, .21], .19, shadow, [0, 1.82, .57]);
  block(bezel, [1.98, 1.34, .17], .16, glass, [0, 1.84, .67]);
  for (const x of [-.31, .31]) {
    block(bezel, [.15, .46, .06], .029, phosphor, [x, 1.86, .76]).rotation.z = -.14;
  }
  block(bezel, [.29, .045, .045], .012, seam, [0, 1.01, .59]);

  const cablePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.60, .27, -.84),
    new THREE.Vector3(1.95, .12, -.72),
    new THREE.Vector3(2.43, .07, -.37),
    new THREE.Vector3(2.45, .07, .24),
    new THREE.Vector3(2.08, .08, .71),
    new THREE.Vector3(2.05, .12, 1.07),
  ]);
  mouse.add(new THREE.Mesh(new THREE.TubeGeometry(cablePath, 28, .027, 8), cream));
  block(mouse, [.69, .33, .86], .16, ivory, [2.05, .20, 1.43]);
  block(mouse, [.024, .025, .29], .009, seam, [2.05, .365, 1.24]);
  return [base, tube, bezel, mouse];
}

export const specTerminalAssembly: AssemblySpec = {
  mode: "hybrid",
  camera: { position: [5.4, 5.1, 12.7], target: [.55, 1.55, .05], fov: 36 },
  yaw: 0,
  groundY: .025,
  createMeshes: createTerminalMeshes,
  finalState: "스펙 터미널 조립 완료",
  parts: stages.map(({ id, name, description, offset }, index): PartSpec => ({
    id, node: id, name, description,
    material: "graphite",
    assembledPosition: [0, 0, 0],
    assembledRotation: [0, 0, 0],
    explodedPosition: offset,
    explodedRotation: [0, index % 2 ? -.24 : .24, 0],
    motion: "explode",
    start: index * .24,
    end: index * .24 + .23,
  })),
};
