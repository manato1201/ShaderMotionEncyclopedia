/* 鋭い稜線の陰影（硬いエッジ）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 5 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const LOOP = 5;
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
  dispose(): void;
};

export function createSubject(): Subject {
  const group = new THREE.Group();
  group.add(cyl(0.85, 0.98, 0.5, "#3a3f47", 0, 0.25, 0, 40));
  const baseGeo = new THREE.OctahedronGeometry(1.05, 0);
  // 硬い稜線: 面ごとに頂点を分けて法線を面の向きにする
  const hardGeo = baseGeo.toNonIndexed();
  hardGeo.computeVertexNormals();
  // 柔らかい側: 同じ位置の頂点を 1 つにまとめ、隣り合う面の法線を平均する(Octahedron / Box は
  // もともと面ごとに頂点が分かれていて法線が面の向きなので、そのままでは off も硬く見えてしまう)
  const smooth = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
    const c = g.clone();
    c.deleteAttribute("normal");
    c.deleteAttribute("uv");
    const m = mergeVertices(c, 1e-4);
    m.computeVertexNormals();
    return m;
  };
  const softGeo = smooth(baseGeo);
  const gemMat = new THREE.MeshPhysicalMaterial({ color: "#7a5aa8", roughness: 0.16, metalness: 0.1, clearcoat: 0.9, flatShading: false });
  const gem = new THREE.Mesh(hardGeo, gemMat);
  gem.position.y = 1.62; gem.scale.y = 1.25; gem.castShadow = true;
  group.add(gem);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(baseGeo),
    new THREE.LineBasicMaterial({ color: "#e6dcf5", transparent: true, opacity: 0.55 }));
  edges.position.copy(gem.position); edges.scale.copy(gem.scale);
  group.add(edges);
  // 機械部品（面取り付きの箱）も並べる
  const partGeo = new THREE.BoxGeometry(0.95, 0.7, 0.95, 4, 3, 4);
  const partHard = partGeo;
  const partSoft = smooth(partGeo);
  const part = new THREE.Mesh(partSoft, std("#9aa2ab", 0.35, 0.85));
  part.position.set(1.75, 0.85, 0.55); part.castShadow = part.receiveShadow = true;
  group.add(part);
  group.add(cyl(0.55, 0.62, 0.5, "#3a3f47", 1.75, 0.25, 0.55, 32));
  return { group,
    update(t, on) {
      const ph = phase(t);
      gem.geometry = on ? hardGeo : softGeo;
      part.geometry = on ? partHard : partSoft;
      gem.rotation.y = ph * TAU;
      edges.rotation.y = ph * TAU;
      part.rotation.y = -ph * TAU * 0.5;
      gem.position.y = 1.62 + Math.sin(ph * TAU * 2) * 0.05;
      edges.position.y = gem.position.y;
    },
    dispose() {
      // on/off で差し替えてシーンから外れる側のジオメトリも解放する
      baseGeo.dispose(); hardGeo.dispose(); softGeo.dispose(); partGeo.dispose(); partSoft.dispose();
    },
    readout(_t, on) {
      return [on ? "稜線で法線を分離 · 面ごとに一定の明るさ" : "法線を平均化 · 面の中で滑らかに移る",
              on ? "宝石と金属部品らしい硬さ" : "粘土のように柔らかく見える"];
    } };
}
