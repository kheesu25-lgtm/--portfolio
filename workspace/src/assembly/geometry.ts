import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { GeoSpec, Pt } from "./types";

/* ---------- geometry builders ---------- */

function extrude(g: Extract<GeoSpec, { type: "extrude" }>): THREE.BufferGeometry {
  // Shape y becomes -z after rotateX(-90deg), so negate z up front to keep data coordinates intact.
  const toV = (p: Pt) => new THREE.Vector2(p[0], -p[1]);
  const shape = new THREE.Shape(g.outline.map(toV));
  (g.holes ?? []).forEach((h) => shape.holes.push(new THREE.Path(h.map(toV))));
  const bevel = g.bevel ?? 0;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: g.depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -(geo.boundingBox?.min.y ?? 0), 0);
  return geo;
}

function roof(g: Extract<GeoSpec, { type: "roof" }>): THREE.BufferGeometry {
  const { hw, hd, rl, h, up, thick } = g;
  const n = 56;
  const stride = n + 1;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  const height = (x: number, z: number) => {
    const sz = (hd - Math.abs(z)) / hd;
    const sx = (hw - Math.abs(x)) / (hw - rl);
    const t = Math.min(1, sz, sx);
    const nx = Math.abs(x) / hw;
    const nz = Math.abs(z) / hd;
    // Concave slope (flatter at the eave, steeper near the ridge) + corner upturn.
    return h * Math.pow(Math.max(t, 0), 1.45) + up * Math.pow(nx * nz, 2.2) * Math.pow(1 - t, 2);
  };

  const top: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) {
      const x = -hw + (2 * hw * i) / n;
      const z = -hd + (2 * hd * j) / n;
      const y = height(x, z);
      top.push([x, y, z]);
      const sz = (hd - Math.abs(z)) / hd;
      const sx = (hw - Math.abs(x)) / (hw - rl);
      // Tile columns run down every facet: u along the eave, v down the slope.
      if (sx < sz) uv.push(z / 0.22, (hw - Math.abs(x)) / 0.26);
      else uv.push(x / 0.22, (hd - Math.abs(z)) / 0.26);
    }
  }
  top.forEach(([x, y, z]) => pos.push(x, y, z));
  top.forEach(([x, y, z], k) => {
    pos.push(x, y - thick, z);
    uv.push(uv[k * 2], uv[k * 2 + 1]);
  });
  const off = top.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = i * stride + j + 1;
      const d = (i + 1) * stride + j + 1;
      idx.push(a, c, b, b, c, d); // top
      idx.push(off + a, off + b, off + c, off + b, off + d, off + c); // bottom
    }
  }

  // Side skirt (duplicated vertices so the edge stays crisp).
  const skirt = (path: number[]) => {
    for (let k = 0; k < path.length - 1; k++) {
      const p = path[k];
      const q = path[k + 1];
      const base = pos.length / 3;
      for (const v of [p, q, off + q, off + p]) {
        pos.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
        uv.push(0, 0);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  };
  const range = (len: number, f: (k: number) => number) => Array.from({ length: len }, (_, k) => f(k));
  skirt(range(stride, (j) => j));
  skirt(range(stride, (j) => n * stride + j));
  skirt(range(stride, (i) => i * stride));
  skirt(range(stride, (i) => i * stride + n));

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export function makeGeometry(g: GeoSpec): THREE.BufferGeometry {
  switch (g.type) {
    case "box":
      return new THREE.BoxGeometry(...g.size);
    case "plane":
      return new THREE.PlaneGeometry(g.size[0], g.size[1]);
    case "rbox":
      return new RoundedBoxGeometry(g.size[0], g.size[1], g.size[2], 4, g.radius);
    case "cyl":
      return new THREE.CylinderGeometry(g.r, g.r, g.h, g.seg ?? 32);
    case "sphere":
      return new THREE.SphereGeometry(g.r, 32, 24);
    case "torus":
      return new THREE.TorusGeometry(g.r, g.tube, 20, g.seg ?? 72, g.arc ?? Math.PI * 2);
    case "lathe":
      return new THREE.LatheGeometry(g.points.map(([x, y]) => new THREE.Vector2(x, y)), g.seg ?? 48);
    case "extrude":
      return extrude(g);
    case "roof":
      return roof(g);
  }
}
