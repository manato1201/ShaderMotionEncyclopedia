/* 熱気と煙の上昇（熱浮力の対流）（Three.js）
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
  const ground = new THREE.Mesh(new THREE.CircleGeometry(4.6, 40), std("#4c5548", 1));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  // 石の炉と薪
  const r = rng(9);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU;
    const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17 + r() * 0.08, 0), std("#7d838b", 0.95));
    stone.position.set(Math.cos(a) * 0.78, 0.13, Math.sin(a) * 0.78);
    stone.rotation.set(r() * 3, r() * 3, r() * 3);
    stone.castShadow = stone.receiveShadow = true; group.add(stone);
  }
  for (let i = 0; i < 5; i++) {
    const log = cyl(0.07, 0.08, 0.95, "#5a4230", 0, 0.16 + i * 0.03, 0, 10);
    log.rotation.z = Math.PI / 2 - 0.25 + r() * 0.2;
    log.rotation.y = i / 5 * TAU;
    group.add(log);
  }
  // 炎（重ねた円錐、揺らぐ）
  const flames: THREE.Mesh[] = [];
  const flameCols: [string, number, number][] = [["#e4572e", 0.42, 1.05], ["#f28c3d", 0.3, 0.82], ["#ffd166", 0.18, 0.58]];
  for (const [col, rad, h] of flameCols) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 20),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.5, transparent: true, opacity: 0.88, roughness: 0.6 }));
    f.position.y = 0.24 + h / 2;
    flames.push(f); group.add(f);
  }
  const fireLight = new THREE.PointLight("#ff9a4d", 14, 9, 1.8);
  fireLight.position.y = 0.9; group.add(fireLight);
  // 煙（スプライト）と火の粉
  const [, sg, smokeTex] = cnv(128, 128);
  const grad = sg.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, "rgba(255,255,255,0.75)");
  grad.addColorStop(0.6, "rgba(255,255,255,0.32)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  sg.fillStyle = grad; sg.fillRect(0, 0, 128, 128);
  smokeTex.needsUpdate = true;
  const N = 160;
  const smoke: THREE.Sprite[] = [];
  const seeds = Array.from({ length: N }, () => ({ off: r(), ang: r() * TAU, rad: r() * 0.3, sp: 0.8 + r() * 0.45 }));
  for (let i = 0; i < N; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: "#9aa0a6", transparent: true, opacity: 0.3, depthWrite: false }));
    smoke.push(s); group.add(s);
  }
  const embers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6),
    new THREE.MeshBasicMaterial({ color: "#ffb056" }), 60);
  group.add(embers);
  const m4 = new THREE.Matrix4();
  let riseSpeed = 0;
  return { group,
    update(t, on) {
      const ph = phase(t);
      flames.forEach((f, i) => {
        const fl = 1 + Math.sin(ph * TAU * 6 + i * 1.7) * 0.09 + Math.sin(ph * TAU * 11 + i) * 0.05;
        f.scale.set(2 - fl, fl, 2 - fl);
        f.rotation.y = ph * TAU * (1 + i * 0.4);
        f.position.x = Math.sin(ph * TAU * 3 + i * 2.1) * 0.045;
      });
      fireLight.intensity = 13 + Math.sin(ph * TAU * 7) * 2.5;
      riseSpeed = on ? 1.4 : 0.25;
      smoke.forEach((s, i) => {
        const seed = seeds[i]!;
        const u = (seed.off + ph * seed.sp) % 1;
        if (on) {
          // 熱いうちは速く上がり、冷めるにつれて横へ広がる
          const y = 0.95 + (1 - Math.pow(1 - u, 1.7)) * 2.9;
          const swirl = seed.ang + u * 5.2;
          const rad = seed.rad + u * u * 0.85;
          s.position.set(Math.cos(swirl) * rad + u * u * 0.7, y, Math.sin(swirl) * rad);
          s.scale.setScalar(0.34 + u * 1.25);
          (s.material as THREE.SpriteMaterial).opacity = 0.34 * Math.sin(clamp(u * 1.15) * Math.PI);
        } else {
          const y = 0.85 + u * 0.55;
          s.position.set(Math.cos(seed.ang) * (seed.rad + u * 1.5) + u * 1.3, y, Math.sin(seed.ang) * (seed.rad + u * 1.5));
          s.scale.setScalar(0.4 + u * 1.1);
          (s.material as THREE.SpriteMaterial).opacity = 0.3 * Math.sin(clamp(u * 1.1) * Math.PI);
        }
      });
      for (let i = 0; i < 60; i++) {
        const seed = seeds[i]!;
        const u = (seed.off * 1.7 + ph * (on ? 1.6 : 0.5)) % 1;
        const y = 0.7 + u * (on ? 2.3 : 0.6);
        const swirl = seed.ang + u * 7;
        const rad = 0.12 + u * 0.4;
        m4.makeTranslation(Math.cos(swirl) * rad + u * u * 0.5, y, Math.sin(swirl) * rad);
        embers.setMatrixAt(i, m4);
      }
      embers.instanceMatrix.needsUpdate = true;
    },
    readout(_t, on) {
      return [`煙 ${N} 個 · 上昇速度 約 ${riseSpeed.toFixed(2)}m/s`,
              on ? "熱い煙が浮力で上がる" : "浮力がなく煙が漂うだけ"];
    } };
}
