import * as THREE from "three";
import { makeSolidMaterial } from "../assembly/materials";
import type { AssemblySpec, PartSpec, Vec3 } from "../assembly/types";

const parts: [id: string, name: string, description: string, offset: Vec3, start: number, end: number][] = [
  ["shell-back", "투명 외장", "껍데기 너머로 부품의 자리가 보입니다.", [-1.56, .64, -1], 0, .24],
  ["board", "기판", "나뉜 부품이 배선을 따라 연결됩니다.", [1.43, .92, .25], .22, .48],
  ["controls", "화면과 조작부", "보는 것과 조작하는 것이 연결됩니다.", [-.9, -1.18, 1.1], .46, .72],
  ["shell-front", "투명 전면", "조립이 끝나도 작동을 이루는 구조가 보입니다.", [1.3, -.5, 1.55], .70, .95],
];

// Geometry adapted from the portfolio's Design Taste reference.
function makeGameBoy() {
  const plastic = makeSolidMaterial(0xacb6b8);
  plastic.transparent = true;
  plastic.opacity = .30;
  plastic.depthWrite = false;
  const teal = makeSolidMaterial(0x397d71), dark = makeSolidMaterial(0x282938);
  const metal = makeSolidMaterial(0x909da3), violet = makeSolidMaterial(0x735caa);
  const lime = makeSolidMaterial(0xa7b56b), copper = makeSolidMaterial(0xc7a365);
  const groups = parts.map(() => new THREE.Group());
  const [back,board,controls,front] = groups;
  function add(parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const box=(parent: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number)=>add(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z);
  function rounded(w: number, h: number, r: number){
    const s=new THREE.Shape(), x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
    s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
    s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    return s;
  }
  function plate(parent: THREE.Group, w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number){
    return add(parent,new THREE.ExtrudeGeometry(rounded(w,h,.16),{depth:d,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:2,curveSegments:8}),mat,x,y,z);
  }
  plate(back,2.15,3.37,.18,plastic,0,0,-.56);
  for(const x of [-1.03,1.03])box(back,.09,3.03,.46,plastic,x,0,-.30);
  for(const y of [-1.58,1.58])box(back,1.93,.11,.43,plastic,0,y,-.30);
  plate(board,1.88,3.08,.09,teal,0,0,-.18);
  box(board,.68,.48,.13,dark,.08,-.04,-.03);
  for(let i=0;i<10;i++){
    box(board,.019,.12,.025,copper,-.19+i*.058,.26,.05);
    box(board,.019,.12,.025,copper,-.19+i*.058,-.33,.05);
  }
  for(let i=0;i<6;i++){
    box(board,.025,.63,.014,copper,-.72+i*.065,-.66-i*.035,.01);
    box(board,.14,.12,.04,metal,.62,-.22-i*.17,.02);
  }
  for(const x of [-.78,.78])for(const y of [-1.35,1.35]){
    const screw=add(board,new THREE.CylinderGeometry(.065,.065,.04,12),metal,x,y,-.02);
    screw.rotation.x=Math.PI/2;
  }
  plate(controls,1.67,1.19,.10,dark,0,.76,.14);
  plate(controls,1.22,.78,.035,lime,0,.78,.28);
  for(let i=0;i<5;i++) box(controls,.075,.075,.016,teal,-.31+i*.14,.76+(i%2)*.10,.33);
  box(controls,.69,.23,.20,dark,-.54,-.65,.23);
  box(controls,.23,.69,.20,dark,-.54,-.65,.23);
  for(const [x,y] of [[.42,-.72],[.77,-.50]]){
    const key=add(controls,new THREE.CylinderGeometry(.155,.155,.18,20),violet,x,y,.32);
    key.rotation.x=Math.PI/2;
  }
  for(const x of [-.20,.14])box(controls,.18,.065,.11,dark,x,-1.03,.37);
  for(let i=0;i<6;i++)box(front,.029,.15,.045,metal,.48+i*.082,-1.27,.34).rotation.z=-.27;
  const shell=plate(front,2.16,3.37,.08,plastic,0,0,.19);
  shell.renderOrder=3;

  return groups;
}

export const gameBoyAssembly: AssemblySpec = {
  mode: "hybrid",
  camera: { position: [4, 2.8, 10], target: [0, 0, 0], fov: 33 },
  yaw: 0,
  groundY: -1.73,
  createMeshes: makeGameBoy,
  finalState: "투명 게임보이 조립 완료",
  parts: parts.map(([id, name, description, explodedPosition, start, end], index): PartSpec => ({
    id, node: id, name, description, explodedPosition, start, end,
    material: "graphite",
    assembledPosition: [0, 0, 0],
    assembledRotation: [0, 0, 0],
    explodedRotation: [0, index % 2 ? .45 : -.4, 0],
    motion: "explode",
  })),
};
