import * as THREE from "three";
import { makeGeometry } from "../assembly/geometry";
import { makeSolidMaterial } from "../assembly/materials";

// +X points toward the front. Every group is expressed in assembled coordinates.
export function makeTaxiModel() {
  const chassis = new THREE.Group();
  const wheels = new THREE.Group();
  const body = new THREE.Group();
  const cabin = new THREE.Group();
  const sign = new THREE.Group();
  const yellow = makeSolidMaterial("#f5c532");
  const amber = makeSolidMaterial("#cf911b");
  const dark = makeSolidMaterial("#29303c");
  const rubber = makeSolidMaterial("#24242a");
  const silver = makeSolidMaterial("#d6dce1");
  const glass = makeSolidMaterial("#547e9a");
  const headlight = new THREE.MeshBasicMaterial({ color: "#fff2c2" });
  const tailLight = new THREE.MeshBasicMaterial({ color: "#d84842" });

  function box(group: THREE.Group, material: THREE.Material, size: [number, number, number], x: number, y: number, z: number, radius = .08) {
    const mesh = new THREE.Mesh(makeGeometry({ type: "rbox", size, radius }), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  function wheelPart(material: THREE.Material, radius: number, width: number, x: number, z: number) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 32), material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, .48, z);
    wheels.add(mesh);
  }

  function window(points: [number, number, number][]) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    cabin.add(new THREE.Mesh(geometry, glass));
  }

  box(chassis, dark, [4.6, .22, 1.58], 0, .53, 0, .10);
  for (const x of [-1.46, 1.43]) {
    for (const side of [-1, 1]) {
      wheelPart(rubber, .46, .34, x, side * .94);
      wheelPart(silver, .27, .05, x, side * 1.117);
      wheelPart(amber, .11, .06, x, side * 1.143);
    }
  }

  box(body, yellow, [4.85, .66, 2.02], 0, .92, 0, .29);
  box(body, yellow, [1.63, .18, 1.9], 1.48, 1.23, 0, .08);
  box(body, dark, [.18, .16, 1.77], 2.36, .70, 0);
  box(body, dark, [.16, .16, 1.77], -2.36, .70, 0);
  box(body, dark, [.07, .22, .70], 2.42, .93, 0, .035);
  for (const side of [-1, 1]) {
    box(body, headlight, [.07, .21, .48], 2.36, 1.04, side * .64, .08);
    box(body, tailLight, [.07, .19, .39], -2.36, 1.04, side * .69, .07);
    for (let i = 0; i < 11; i++) {
      const x = -1.19 + i * .215;
      box(body, dark, [.205, .10, .031], x, i % 2 === 0 ? 1.03 : .92, side * 1.015, .01);
    }
    box(body, amber, [.22, .055, .048], .54, 1.15, side * 1.015, .02);
    box(body, amber, [.22, .055, .048], -.42, 1.15, side * 1.015, .02);
  }

  const profile = new THREE.Shape();
  profile.moveTo(-1.48, 1.21);
  profile.lineTo(-1.05, 1.95);
  profile.quadraticCurveTo(-.98, 2.05, -.81, 2.05);
  profile.lineTo(.51, 2.05);
  profile.quadraticCurveTo(.68, 2.05, .75, 1.92);
  profile.lineTo(1.25, 1.21);
  profile.closePath();
  const upper = new THREE.ExtrudeGeometry(profile, { depth: 1.62, bevelSize: .055, bevelThickness: .06, bevelSegments: 3 });
  upper.translate(0, 0, -.81);
  cabin.add(new THREE.Mesh(upper, yellow));
  window([[1.238, 1.36, .72], [1.238, 1.36, -.72], [.836, 1.94, -.68], [.836, 1.94, .68]]);
  window([[-1.49, 1.35, -.69], [-1.49, 1.35, .69], [-1.17, 1.91, .65], [-1.17, 1.91, -.65]]);
  for (const side of [-1, 1]) {
    const z = side * .878;
    const rear: [number, number, number][] = [[-1.28, 1.36, z], [-.16, 1.36, z], [-.16, 1.92, z], [-.94, 1.92, z]];
    const front: [number, number, number][] = [[-.04, 1.36, z], [1.05, 1.36, z], [.64, 1.92, z], [-.04, 1.92, z]];
    window(side === 1 ? rear : rear.reverse());
    window(side === 1 ? front : front.reverse());
    box(cabin, yellow, [.24, .14, .29], .96, 1.38, side * .95, .06);
  }

  box(sign, dark, [1.25, .11, .57], -.04, 2.13, 0, .05);
  box(sign, yellow, [1.16, .34, .51], -.04, 2.33, 0, .11);
  const board = document.createElement("canvas");
  board.width = 256;
  board.height = 80;
  const context = board.getContext("2d")!;
  context.fillStyle = "#24242a";
  context.font = "900 65px system-ui";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("TAXI", 128, 44);
  const map = new THREE.CanvasTexture(board);
  map.colorSpace = THREE.SRGBColorSpace;
  const letters = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: .18, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const label = new THREE.Mesh(new THREE.PlaneGeometry(1.01, .30), letters);
    label.position.set(-.04, 2.33, side * .258);
    label.rotation.y = side === 1 ? 0 : Math.PI;
    sign.add(label);
  }

  return [chassis, wheels, body, cabin, sign];
}
