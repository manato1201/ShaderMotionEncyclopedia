/* 方解石の複屈折（二重に見える文字）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 4 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 4;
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
  const [paper, pg, paperTex] = cnv(640, 420);
  void paper;
  pg.fillStyle = "#f3ead8"; pg.fillRect(0, 0, 640, 420);
  pg.fillStyle = "#22304a"; pg.textAlign = "center";
  pg.font = "bold 92px sans-serif"; pg.fillText("方解石", 320, 150);
  pg.font = "bold 54px sans-serif"; pg.fillText("CALCITE", 320, 240);
  pg.strokeStyle = "#b3402e"; pg.lineWidth = 6;
  pg.beginPath(); pg.arc(320, 330, 42, 0, TAU); pg.stroke();
  pg.beginPath(); pg.moveTo(320, 288); pg.lineTo(320, 372); pg.moveTo(278, 330); pg.lineTo(362, 330); pg.stroke();
  paperTex.needsUpdate = true;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.36),
    new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9 }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.y = 0.02; sheet.receiveShadow = true;
  group.add(sheet);
  // 二重像（異常光）: 結晶の footprint の中だけに薄く重ねる文字面
  const ghostTex = paperTex.clone();
  ghostTex.repeat.set(1.9 / 3.6, 1.3 / 2.36);
  ghostTex.offset.set(0.5 - 1.9 / 7.2, 0.5 - 1.3 / 4.72 + 0.04);
  ghostTex.needsUpdate = true;
  const ghost = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3),
    new THREE.MeshBasicMaterial({ map: ghostTex, transparent: true, opacity: 0.6, depthWrite: false }));
  ghost.rotation.x = -Math.PI / 2; ghost.position.y = 0.035;
  group.add(ghost);
  // 結晶（菱面体っぽく少し傾けた箱、半透明）
  const crystal = new THREE.Group();
  const bodyM = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 1.3),
    new THREE.MeshPhysicalMaterial({ color: "#dfe9e4", transparent: true, opacity: 0.38, roughness: 0.12, metalness: 0, clearcoat: 0.6 }));
  bodyM.position.y = 0.3; bodyM.castShadow = true;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(bodyM.geometry),
    new THREE.LineBasicMaterial({ color: "#9fb8ad" }));
  edges.position.copy(bodyM.position);
  crystal.add(bodyM, edges);
  crystal.position.set(0, 0.02, -0.1);
  group.add(crystal);
  let shift = 0;
  return { group,
    update(t, on) {
      const ang = Math.sin(phase(t) * TAU) * 0.49; // ±28°
      crystal.rotation.y = ang;
      shift = on ? 0.34 : 0;
      ghost.visible = on;
      // 異常光の像は結晶の回転に合わせてずれる
      ghost.position.x = Math.sin(ang) * shift;
      ghost.position.z = -0.1 + Math.cos(ang) * shift * 0.55;
      ghost.rotation.z = -ang;
    },
    readout(_t, on) {
      return [on ? `像のずれ ${shift.toFixed(2)}m · 常光+異常光` : "像は一つだけ",
              "結晶を回すと異常光の像だけ回る"];
    } };
}
