/* 前腕のねじれ分散（ツイストボーン）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 6 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 6;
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
  // 前腕: 縞テクスチャの筒を節ごとに積む
  const [, g, tex] = cnv(256, 64);
  // 肌色の地に縦線。ねじれると縦線が螺旋になって分散の様子が読める
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#e8b48c" : "#dda075"; g.fillRect(i * 32, 0, 32, 64); }
  g.fillStyle = "#b03a2e"; g.fillRect(0, 0, 14, 64);
  g.fillStyle = "#1f7a8c"; g.fillRect(128, 0, 14, 64);
  g.fillStyle = "rgba(138,75,58,0.55)";
  for (const x of [64, 192]) g.fillRect(x, 0, 6, 64);
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  const SEG = 26;
  const armGeo = new THREE.CylinderGeometry(0.40, 0.30, 2.5, 36, SEG, true);
  const armBase = (armGeo.attributes.position as THREE.BufferAttribute).array.slice();
  const arm = new THREE.Mesh(armGeo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, side: THREE.DoubleSide }));
  arm.rotation.z = Math.PI / 2 - 0.32;
  arm.position.set(-0.15, 1.45, 0);
  arm.castShadow = true;
  group.add(arm);
  // 肘側（袖）と手
  const sleeve = cyl(0.5, 0.56, 0.85, "#33506e", -1.6, 1.88, 0, 28);
  sleeve.rotation.z = Math.PI / 2 - 0.32;
  group.add(sleeve);
  const cuff = cyl(0.47, 0.47, 0.16, "#e8e3d8", -1.28, 1.78, 0, 28);
  cuff.rotation.z = Math.PI / 2 - 0.32;
  group.add(cuff);
  // 肩から肘までの上腕(袖の先)。腕であることの手がかり
  const upperArm = cyl(0.42, 0.46, 0.9, "#33506e", -2.15, 2.02, 0, 28);
  upperArm.rotation.z = Math.PI / 2 - 0.32;
  group.add(upperArm);
  const hand = new THREE.Group();
  const palm = box(0.72, 0.18, 0.6, "#e0b48f", 0.34, 0, 0);
  hand.add(palm);
  for (let i = 0; i < 4; i++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.38, 6, 12), std("#e0b48f", 0.65));
    finger.position.set(0.92, 0, -0.22 + i * 0.15);
    finger.rotation.z = Math.PI / 2;
    finger.castShadow = true;
    hand.add(finger);
  }
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.24, 6, 12), std("#e0b48f", 0.65));
  thumb.position.set(0.42, 0, 0.34); thumb.rotation.set(0.7, 0, Math.PI / 2.4);
  hand.add(thumb);
  hand.scale.setScalar(1.15);
  group.add(hand);
  let twistDeg = 0;
  return { group,
    update(t, on) {
      const twist = Math.sin(phase(t) * TAU) * 2.62; // ±150°
      twistDeg = twist * 180 / Math.PI;
      const pos = armGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = armBase[i * 3]!, y = armBase[i * 3 + 1]!, z = armBase[i * 3 + 2]!;
        const u = 0.5 - y / 2.5; // 0=肘側 1=手首側
        // on: 全体へ分散 / off: 手首近くに集中して潰れる
        const k = on ? Math.pow(u, 1.25) : sstep(0.72, 0.97, u);
        const a = twist * k;
        const pinch = on ? 1 : 1 - Math.exp(-((u - 0.85) ** 2) / 0.004) * 0.42 * clamp(Math.abs(twist) / 2.62);
        const ca = Math.cos(a), sa = Math.sin(a);
        pos.setXYZ(i, (x * ca - z * sa) * pinch, y, (x * sa + z * ca) * pinch);
      }
      pos.needsUpdate = true;
      armGeo.computeVertexNormals();
      // 手は手首の回転に付いていく（手首は腕の右下の端）
      hand.position.set(1.02, 1.07, 0);
      hand.rotation.set(0, 0, -0.32);
      hand.rotateX(twist);
    },
    readout(_t, on) {
      return [`手首の回転 ${twistDeg.toFixed(0)}° · 補助ボーン 6 本`,
              on ? `1 区間あたり約 ${Math.abs(twistDeg / 6).toFixed(0)}°` : "手首近くで細く潰れる"];
    } };
}
