/* リボンスパイン（背骨のしなやかな曲げ）（Three.js）
   実物の表現として組む。絵は時間 t と比較の on だけで決まり、
   位相は t / 10 の小数部なのでループの頭と尻が一致する。 */
import * as THREE from "three";

export const LOOP = 10;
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
  // 腰と頭
  const hips = box(0.62, 0.34, 0.42, "#3c4048", 0, 0.95, 0);
  group.add(hips);
  group.add(cyl(0.09, 0.1, 0.85, "#3c4048", -0.17, 0.45, 0, 12));
  group.add(cyl(0.09, 0.1, 0.85, "#3c4048", 0.17, 0.45, 0, 12));
  const chest = new THREE.Group();
  const chestMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.34, 8, 20), std("#7a4a6b", 0.75));
  chestMesh.scale.set(1.25, 1, 0.85); chestMesh.castShadow = true; chest.add(chestMesh);
  const head = sph(0.17, "#e0b48f", 0, 0.52, 0); head.scale.y = 1.12; chest.add(head);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.44, 6, 14), std("#7a4a6b", 0.75));
  armL.position.set(-0.44, 0.12, 0); armL.rotation.z = 0.5; armL.castShadow = true; chest.add(armL);
  const armR = armL.clone(); armR.position.x = 0.44; armR.rotation.z = -0.5; chest.add(armR);
  group.add(chest);
  // 背骨の節（帯に沿う椎骨）と帯そのもの
  const SEG = 9;
  const vertebrae: THREE.Mesh[] = [];
  for (let i = 0; i < SEG; i++) {
    const v = cyl(0.13, 0.13, 0.075, i % 2 ? "#e8e3d8" : "#d8cfc0", 0, 0, 0, 18);
    vertebrae.push(v); group.add(v);
  }
  const ribbonGeo = new THREE.PlaneGeometry(0.34, 1, 1, 40);
  const [, rg, ribbonTex] = cnv(64, 256);
  for (let i = 0; i < 8; i++) { rg.fillStyle = i % 2 ? "#3fd8c7" : "#2a8a80"; rg.fillRect(0, i * 32, 64, 32); }
  ribbonTex.needsUpdate = true;
  const ribbon = new THREE.Mesh(ribbonGeo, new THREE.MeshStandardMaterial({ map: ribbonTex, side: THREE.DoubleSide, roughness: 0.6 }));
  ribbon.castShadow = true; group.add(ribbon);
  const ribbonBase = (ribbonGeo.attributes.position as THREE.BufferAttribute).array.slice();
  let bendDeg = 0;
  return { group,
    update(t, on) {
      const ph = phase(t);
      const bend = Math.sin(ph * TAU) * 0.91;      // 反り ±52°
      const twist = Math.sin(ph * TAU + 1.2) * 0.66; // ひねり ±38°
      bendDeg = bend * 180 / Math.PI;
      // 背骨の中心線: on は弧、off は腰の上 1 点で折れる
      const spinePoint = (u: number): [THREE.Vector3, number, number] => {
        const L = 0.78;
        if (on) {
          const a = bend * u;
          const R = Math.abs(bend) > 0.01 ? L / bend : 1e6;
          const x = Math.sin(a) * R * Math.sign(bend || 1) * (Math.abs(bend) > 0.01 ? 1 : 0);
          return [new THREE.Vector3(x * 0.62, 1.12 + L * u * Math.cos(bend * u * 0.55), 0), bend * u, twist * u];
        }
        const kink = 0.35;
        if (u < kink) return [new THREE.Vector3(0, 1.12 + L * u, 0), 0, 0];
        const v = (u - kink) / (1 - kink);
        return [new THREE.Vector3(Math.sin(bend) * L * (1 - kink) * v, 1.12 + L * kink + Math.cos(bend) * L * (1 - kink) * v, 0), bend, twist];
      };
      vertebrae.forEach((v, i) => {
        const u = i / (SEG - 1);
        const [p, a, tw] = spinePoint(u);
        v.position.copy(p);
        v.rotation.set(0, tw, -a);
      });
      const [top, topA, topTw] = spinePoint(1);
      chest.position.copy(top).y += 0.18;
      chest.rotation.set(0, topTw, -topA);
      // 帯を背骨に沿わせる
      const pos = ribbonGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const bx = ribbonBase[i * 3]!, by = ribbonBase[i * 3 + 1]!;
        const u = by + 0.5;
        const [p, a, tw] = spinePoint(u);
        const side = new THREE.Vector3(Math.cos(tw), 0, -Math.sin(tw));
        const pt = p.clone().addScaledVector(side, bx);
        pt.z -= 0.16; // 背中側
        pt.x += Math.sin(a) * 0.0;
        pos.setXYZ(i, pt.x, pt.y, pt.z);
      }
      pos.needsUpdate = true;
      ribbonGeo.computeVertexNormals();
    },
    readout(_t, on) {
      return [`反り ${bendDeg.toFixed(0)}° · 節 ${SEG} 個`,
              on ? `1 節あたり約 ${Math.abs(bendDeg / SEG).toFixed(0)}° ずつ曲がる` : "腰の上 1 点で折れる"];
    } };
}
