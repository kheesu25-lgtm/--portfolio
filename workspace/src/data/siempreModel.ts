import * as THREE from "three";
import { makeGeometry } from "../assembly/geometry";
import { makeSolidMaterial } from "../assembly/materials";

// Geometry and colors from public/siempre-jukebox.html in kheesu25-lgtm/--portfolio.
export function makeSiempreModel() {
  const flat = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const plum = makeSolidMaterial(0x622d49), pink = makeSolidMaterial(0xc7739b), cream = makeSolidMaterial(0xffdfce);
  const ink = makeSolidMaterial(0x342332), gold = makeSolidMaterial(0xe6ad70), neon = flat(0xff70b7);
  const parts = Array.from({ length: 5 }, () => new THREE.Group());
  function mesh(parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) {
    const item = new THREE.Mesh(geometry,material);
    item.position.set(x,y,z);
    parent.add(item);
    return item;
  }
  const box = (parent: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) =>
    mesh(parent, makeGeometry({ type: "rbox", size: [w, h, d], radius: Math.min(.045, h / 4, d / 4) }), mat, x, y, z);
  function arch(radius: number, bottom: number, spring: number) {
    const shape = new THREE.Shape();
    shape.moveTo(-radius,bottom);
    shape.lineTo(radius,bottom);
    shape.lineTo(radius,spring);
    shape.absarc(0,spring,radius,0,Math.PI,false);
    shape.closePath();
    return shape;
  }
  function shell(parent: THREE.Group, r: number, bottom: number, spring: number, depth: number, z: number, material: THREE.Material, bevel = .045) {
    return mesh(parent,new THREE.ExtrudeGeometry(arch(r,bottom,spring),{
      depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:20
    }),material,0,0,z);
  }
  shell(parts[0],1.34,.15,2.53,.98,-.57,plum);
  shell(parts[0],1.22,.23,2.55,.13,.45,pink);
  shell(parts[0],1.04,.46,2.55,.045,.62,ink,.023);
  for (const [w,y,d] of [[2.91,.12,1.38],[2.74,.29,1.28]]) {
    box(parts[0],w,.17,d, y<.2?plum:cream,0,y,-.05);
  }
  box(parts[1],1.65,.09,.22,gold,0,2.47,.83);
  const colors = [0xf075b4,0xa699ff,0xffbb79,0x85e4d2,0xff9bc0];
  colors.forEach((color,i) => {
    const record = new THREE.Group();
    const disc = mesh(record,new THREE.CylinderGeometry(.268,.268,.033,32),ink,0,0,0);
    disc.rotation.x = Math.PI/2;
    mesh(record,new THREE.CircleGeometry(.105,16),flat(color),0,0,.021);
    mesh(record,new THREE.RingGeometry(.216,.225,28),flat(color),0,0,.020);
    record.position.set((i-2)*.31,2.72,.77+i*.017);
    parts[1].add(record);
  });
  box(parts[2],1.90,.32,.16,cream,0,1.48,.74);
  colors.forEach((color,i) => box(parts[2],.17,.13,.11,makeSolidMaterial(color),-.71+i*.24,1.48,.87));
  box(parts[2],.23,.19,.11,gold,.69,1.48,.87);
  box(parts[2],.13,.031,.02,ink,.69,1.49,.935);
  box(parts[2],1.72,.74,.11,pink,0,.88,.73);
  for(let i=0;i<9;i++) box(parts[2],1.28,.025,.025,plum,0,.61+i*.059,.80);
  box(parts[3],1.61,.09,.68,plum,0,1.88,.85);
  const platter = mesh(parts[3],new THREE.CylinderGeometry(.304,.304,.046,32),gold,-.12,1.946,.91);
  const playing = new THREE.Group();
  playing.position.copy(platter.position);
  parts[3].add(playing);
  mesh(playing,new THREE.CylinderGeometry(.28,.28,.022,32),ink,0,.038,0);
  const label = mesh(playing,new THREE.CircleGeometry(.092,16),flat(0xff73b9),0,.050,0);
  label.rotation.x=-Math.PI/2;
  box(playing,.038,.005,.07,gold,.13,.052,0);
  const arm = new THREE.Group();
  arm.position.set(.58,2.04,.68);
  parts[3].add(arm);
  mesh(parts[3],new THREE.CylinderGeometry(.084,.084,.16,16),gold,.58,2.01,.68);
  const needle = box(arm,.62,.046,.05,cream,-.28,0,.12);
  needle.rotation.y=.41;
  box(arm,.085,.065,.079,pink,-.56,-.018,.24);
  const glass = new THREE.MeshBasicMaterial({ color: 0xffaccf, transparent: true, opacity: .10, depthWrite: false });
  const cover = mesh(parts[4], new THREE.ShapeGeometry(arch(.94, 2.06, 2.17), 28), glass, 0, 0, .88);
  cover.renderOrder = 3;
  function tube(points: THREE.Vector3[], r: number, material: THREE.Material) {
    return mesh(parts[4],new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),56,r,8),material,0,0,0);
  }
  const border = [new THREE.Vector3(-1.12,.48,.75),new THREE.Vector3(-1.12,2.54,.75)];
  for (let i=1;i<=24;i++) {
    const a=Math.PI-i*Math.PI/24;
    border.push(new THREE.Vector3(Math.cos(a)*1.12,2.54+Math.sin(a)*1.12,.75));
  }
  border.push(new THREE.Vector3(1.12,.48,.75));
  tube(border,.059,gold);
  tube(border.map(p=>new THREE.Vector3(p.x,p.y,p.z+.05)),.027,neon);
  // Mount the plaque to the cabinet face, above the glass and inside the neon arch.
  const badgeY = 3.29;
  box(parts[0], 1.02, .27, .10, gold, 0, badgeY, .70);
  box(parts[0], .95, .218, .028, plum, 0, badgeY, .751);
  const title = document.createElement("canvas");
  title.width = 512;
  title.height = 128;
  const ctx = title.getContext("2d")!;
  ctx.fillStyle = "#fff0d1";
  ctx.font = "bold 76px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SIEMPRE", title.width / 2, title.height / 2 + 4);
  const map = new THREE.CanvasTexture(title);
  map.colorSpace = THREE.SRGBColorSpace;
  const lettering = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: .15, toneMapped: false });
  mesh(parts[0], new THREE.PlaneGeometry(.86, .185), lettering, 0, badgeY, .767);

  return parts;
}
