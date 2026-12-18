/* 平面投影の影（影地図なしの鋭い影）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 5 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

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
};

export function createSubject(): Subject {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), std("#8f8672", 1));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  // 人物（跳ぶ）
  const person = new THREE.Group();
  const buildFigure = (mat: THREE.Material) => {
    const f = new THREE.Group();
    const add = (geo: THREE.BufferGeometry, x: number, y: number, z: number, rz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z); m.rotation.z = rz; f.add(m); return m;
    };
    add(new THREE.CapsuleGeometry(0.19, 0.42, 8, 18), 0, 1.12, 0);
    add(new THREE.SphereGeometry(0.16, 24, 18), 0, 1.68, 0);
    add(new THREE.CapsuleGeometry(0.065, 0.42, 6, 12), -0.36, 1.32, 0, 0.85);
    add(new THREE.CapsuleGeometry(0.065, 0.42, 6, 12), 0.36, 1.32, 0, -0.85);
    add(new THREE.CapsuleGeometry(0.08, 0.5, 6, 12), -0.16, 0.42, 0, 0.22);
    add(new THREE.CapsuleGeometry(0.08, 0.5, 6, 12), 0.16, 0.42, 0, -0.22);
    return f;
  };
  const figure = buildFigure(std("#4a6b8a", 0.75));
  figure.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = false; });
  person.add(figure);
  group.add(person);
  // 平面投影の影: 同じ形を地面へ潰して光の方向へ倒す
  const shadowMat = new THREE.MeshBasicMaterial({ color: "#2e2a24", transparent: true, opacity: 0.42, depthWrite: false });
  const shadow = buildFigure(shadowMat);
  shadow.rotation.order = "YXZ";
  shadow.rotation.x = Math.PI / 2; // 形を地面へ倒して投影する
  shadow.position.y = 0.015;
  group.add(shadow);
  // 小道具（ボールと箱にも同じ影）
  const ball = sph(0.3, "#e4572e", 1.7, 0.3, 0.7);
  ball.castShadow = false; group.add(ball);
  const ballShadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), shadowMat);
  ballShadow.rotation.x = -Math.PI / 2; ballShadow.position.y = 0.012; group.add(ballShadow);
  let jumpH = 0;
  return { group,
    update(t, on) {
      const ph = phase(t);
      jumpH = Math.abs(Math.sin(ph * TAU)) * 1.1;
      person.position.y = jumpH;
      person.position.x = Math.sin(ph * TAU * 2) * 0.0;
      figure.rotation.z = Math.sin(ph * TAU) * 0.06;
      // 光は左上から: 影は右へ倒れて伸びる。高さで薄くなる
      shadow.visible = on;
      ballShadow.visible = on;
      shadow.rotation.y = 0.55;
      shadow.position.x = jumpH * 0.4;
      shadow.position.z = jumpH * 0.25;
      shadow.scale.set(1.1, 1.35 + jumpH * 0.3, 0.06);
      shadowMat.opacity = on ? clamp(0.46 - jumpH * 0.2, 0.2, 0.46) : 0;
      ballShadow.position.x = 1.7 + 0.42;
      ballShadow.position.z = 0.7 + 0.22;
      ballShadow.scale.set(1.7, 1.15, 1);
      ball.position.y = 0.3 + Math.abs(Math.cos(ph * TAU)) * 0.55;
    },
    readout(_t, on) {
      return [`跳躍の高さ ${jumpH.toFixed(2)}m · 影の伸び 約 ${(1.55 + jumpH * 0.35).toFixed(2)} 倍`,
              on ? "輪郭の鋭い投影影" : "影がなく接地感が消える"];
    } };
}
