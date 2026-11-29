export type Vec3 = [number, number, number];
export type Pt = [number, number];

export type AssemblyMode = "exploded" | "layered" | "hybrid";
export type MaterialKind =
  | "silver" | "cobalt" | "graphite" | "pcb" | "glass" | "screen" | "ice"
  | "blue" | "chrome" | "lcd" | "rubber" | "disc"
  | "paint" | "livery" | "darkglass"
  | "glassBlue" | "crtScreen" | "macScreen" | "toyWhite" | "toyBlue" | "toyNavy" | "toyYellow" | "toySilver"
  | "stone" | "wood" | "plaster" | "hanji" | "tile";

export type GeoSpec =
  | { type: "box"; size: Vec3 }
  | { type: "plane"; size: [number, number] }
  | { type: "rbox"; size: Vec3; radius: number }
  | { type: "cyl"; r: number; h: number; seg?: number }
  | { type: "sphere"; r: number }
  | { type: "torus"; r: number; tube: number; arc?: number; seg?: number }
  | { type: "lathe"; points: [number, number][]; seg?: number }
  /** XZ outline (with optional holes) extruded upward with a soft bevel. Base sits at y = 0. */
  | { type: "extrude"; outline: Pt[]; holes?: Pt[][]; depth: number; bevel?: number }
  /** Curved Korean hip-gable roof: half width, half depth, half ridge length, height, eave upturn, thickness. */
  | { type: "roof"; hw: number; hd: number; rl: number; h: number; up: number; thick: number };

export interface DetailSpec {
  geo: GeoSpec;
  material: MaterialKind;
  position: Vec3;
  rotation?: Vec3;
}

/** One physical component. All transforms live in data, never inside scene code. */
export interface PartSpec {
  id: string;
  /** GLB node name (used once a Blender model replaces the procedural geometry). */
  node: string;
  name: string;
  description: string;
  geo?: GeoSpec;
  material: MaterialKind;
  details?: DetailSpec[];
  assembledPosition: Vec3;
  explodedPosition: Vec3;
  assembledRotation: Vec3;
  explodedRotation: Vec3;
  /** exploded: fly in from offset. stack: layer fades in while sliding (layered assembly). */
  motion: "explode" | "stack";
  start: number;
  end: number;
}

export interface CameraConfig {
  position: Vec3;
  target: Vec3;
  fov: number;
}

export interface AssemblySpec {
  mode: AssemblyMode;
  /** Custom meshes in the same order as parts. */
  createMeshes?: () => Group[];
  /** GLB model URL. When absent the engine renders procedural geometry from the part list. */
  modelUrl?: string;
  camera: CameraConfig;
  /** Fixed yaw of the whole object inside the camera frame. */
  yaw: number;
  /** Height of the contact-shadow floor. */
  groundY?: number;
  parts: PartSpec[];
  finalState: string;
  /** 브라운관처럼 화면이 있는 오브젝트: 화면 모서리(부품 좌표)를 알려 주면 DOM 연출이 그 위치에서 시작합니다. */
  screen?: { part: string; quad: [Vec3, Vec3, Vec3, Vec3]; /** 진입 연출에서 쓸 8비트 화면 그림 (기본 crt) */ art?: "crt" | "mac" };
}
import type { Group } from "three";

