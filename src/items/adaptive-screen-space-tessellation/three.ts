/* 地形の適応テッセレーション（近い所・急な所だけ細かく）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 8 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 8;
export const TAU = Math.PI * 2;
export const phase = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 0→1→0 の往復 */
export const pp = (u: number): number => 1 - Math.abs(1 - 2 * u);
export const sstep = (a: number, b: number, x: number): number => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** 固定シードの乱数（絵は時間 t と on だけで決まる） */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
export const std = (color: string, roughness = 0.8, metalness = 0): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const shadowed = <T extends THREE.Mesh>(m: T): T => {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
export const box = (w: number, h: number, d: number, color: string, x: number, y: number, z: number): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, 0.85)));
  m.position.set(x, y, z);
  return m;
};
export const sph = (r: number, color: string, x: number, y: number, z: number): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), std(color, 0.7)));
  m.position.set(x, y, z);
  return m;
};
export const cyl = (rt: number, rb: number, h: number, color: string, x: number, y: number, z: number, seg = 24): THREE.Mesh => {
  const m = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(color, 0.85)));
  m.position.set(x, y, z);
  return m;
};
/** canvas テクスチャを作る */
export const cnv = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D, THREE.CanvasTexture] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return [c, g, tex];
};

export type Subject = {
  group: THREE.Group;
  update(t: number, on: boolean): void;
  readout(t: number, on: boolean): string[];
};

export function createSubject(): Subject {
  const group = new THREE.Group();
  const W = 7, D = 5;
  const height = (x: number, z: number) =>
    1.55 * Math.exp(-((x + 1.5) ** 2 + (z + 0.6) ** 2) / 1.5) +
    1.15 * Math.exp(-((x - 1.7) ** 2 + (z - 0.9) ** 2) / 1.1) +
    0.35 * Math.sin(x * 1.7) * Math.cos(z * 2.1) + 0.12;
  const slope = (x: number, z: number) => {
    const e = 0.06;
    return Math.hypot(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e);
  };
  // 地形本体（色は高さで岩→草→雪）
  const seg = 110;
  const geo = new THREE.PlaneGeometry(W, D, seg, Math.round(seg * D / W));
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cLow = new THREE.Color("#4a7c59"), cRock = new THREE.Color("#8a7f72"), cSnow = new THREE.Color("#eef2f5"), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = height(x, z);
    pos.setY(i, h);
    tmp.copy(cLow).lerp(cRock, clamp((h - 0.45) / 0.7)).lerp(cSnow, clamp((h - 1.35) / 0.45));
    colors.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  terrain.receiveShadow = true; terrain.castShadow = true;
  group.add(terrain);
  // 網（ワイヤー）: off=一様に粗い / on=斜面と手前だけ細かい
  const wire = (adaptive: boolean) => {
    const pts: number[] = [];
    const cell = (x0: number, z0: number, s: number, depth: number) => {
      const cx = x0 + s / 2, cz = z0 + s / 2;
      const want = adaptive && depth < 3 && (slope(cx, cz) > 0.55 || (cz > 0.9 && slope(cx, cz) > 0.3));
      if (want) { const h2 = s / 2; cell(x0, z0, h2, depth + 1); cell(x0 + h2, z0, h2, depth + 1); cell(x0, z0 + h2, h2, depth + 1); cell(x0 + h2, z0 + h2, h2, depth + 1); return; }
      const c: [number, number][] = [[x0, z0], [x0 + s, z0], [x0 + s, z0 + s], [x0, z0 + s]];
      for (let k = 0; k < 4; k++) {
        const a = c[k]!, b = c[(k + 1) % 4]!;
        pts.push(a[0], height(a[0], a[1]) + 0.012, a[1], b[0], height(b[0], b[1]) + 0.012, b[1]);
      }
      pts.push(c[0]![0], height(c[0]![0], c[0]![1]) + 0.012, c[0]![1], c[2]![0], height(c[2]![0], c[2]![1]) + 0.012, c[2]![1]);
    };
    const s = 0.5;
    for (let x = -W / 2; x < W / 2 - 0.01; x += s) for (let z = -D / 2; z < D / 2 - 0.01; z += s) cell(x, z, s, 0);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts), 3));
    return { lines: new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: adaptive ? "#ffd166" : "#e8e8e8", transparent: true, opacity: 0.75 })), tris: pts.length / 9 };
  };
  const coarse = wire(false), fine = wire(true);
  group.add(coarse.lines, fine.lines);
  // 木を数本（大きさの目安）
  const r = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = -3.2 + r() * 6.4, z = -2.2 + r() * 4.4, h = height(x, z);
    if (h > 1.15) continue;
    const tree = new THREE.Group();
    tree.add(cyl(0.02, 0.03, 0.16, "#6b4a2f", 0, 0.08, 0, 6));
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 8), std("#2f5d3a", 0.9));
    cone.position.y = 0.36; cone.castShadow = true; tree.add(cone);
    tree.position.set(x, h, z); group.add(tree);
  }
  return { group,
    update(t, on) {
      coarse.lines.visible = !on; fine.lines.visible = on;
      group.rotation.y = Math.sin(phase(t) * TAU) * 0.16;
    },
    readout(_t, on) {
      return [on ? `三角形 ${fine.tris} · 斜面で最大8倍の細かさ` : `三角形 ${coarse.tris} · 一様 0.5m 格子`,
              on ? "割る条件: 斜面の傾き + 手前" : "稜線が角ばって崩れる"];
    } };
}
