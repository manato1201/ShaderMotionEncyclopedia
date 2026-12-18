/* ラグドール(関節の可動域で止まる)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
   位相は t / 10 の小数部で、時間の係数は整数周期なのでループの頭と尻が一致する。 */

import * as THREE from "three";
import { fmt } from "../../kit/hud";

export const LOOP = 10;
export const TAU = Math.PI * 2;
export const ph = (t: number): number => ((t / LOOP) % 1 + 1) % 1;
export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;
export const smooth = (a: number, b: number, x: number): number => {
  const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u);
};
export const seg = (u: number, a: number, b: number): number => smooth(a, b, u);
export const ping = (u: number): number => 1 - Math.abs(1 - 2 * (((u % 1) + 1) % 1));
export const easeIO = (u: number): number => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
export const wave = (t: number, cycles = 1): number => Math.sin(ph(t) * TAU * cycles);

export type Subject = {
  group: THREE.Group;
  update(t: number, on: boolean): void;
  hud(t: number, on: boolean): { tag: string; lines: string[] };
};

export function mat(color: string, roughness = 0.65, metalness = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}
export function phys(color: string, extra: Partial<THREE.MeshPhysicalMaterialParameters> = {}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.35, clearcoatRoughness: 0.4, ...extra });
}
export function glowMat(color: string, intensity = 2.2): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color: "#14161a", emissive: color, emissiveIntensity: intensity, roughness: 0.6 });
}
export function put(parent: THREE.Object3D, m: THREE.Object3D, x = 0, y = 0, z = 0): typeof m {
  m.position.set(x, y, z); parent.add(m); return m;
}
export function mesh(geo: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(geo, material); m.castShadow = true; m.receiveShadow = true; return m;
}
export function box(w: number, h: number, d: number, material: THREE.Material): THREE.Mesh {
  return mesh(new THREE.BoxGeometry(w, h, d), material);
}
export function sph(r: number, material: THREE.Material, w = 32, h = 24): THREE.Mesh {
  return mesh(new THREE.SphereGeometry(r, w, h), material);
}
export function cyl(rt: number, rb: number, h: number, material: THREE.Material, segN = 28): THREE.Mesh {
  return mesh(new THREE.CylinderGeometry(rt, rb, h, segN), material);
}
export function cap(r: number, len: number, material: THREE.Material): THREE.Mesh {
  return mesh(new THREE.CapsuleGeometry(r, len, 8, 24), material);
}
export function cone(r: number, h: number, material: THREE.Material, segN = 28): THREE.Mesh {
  return mesh(new THREE.ConeGeometry(r, h, segN), material);
}
/** 関節ピボット。子メッシュは下向き(-Y)に伸びる */
export function limb(parent: THREE.Object3D, x: number, y: number, z: number, r: number, len: number, material: THREE.Material): THREE.Group {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z); parent.add(pivot);
  const m = cap(r, Math.max(len - r * 1.2, 0.02), material); m.position.y = -len / 2; pivot.add(m);
  const joint = sph(r * 1.02, material); pivot.add(joint);
  return pivot;
}
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"); if (!g) throw new Error("2D canvas が使えない");
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}
export function shaderPlane(w: number, h: number, fragment: string, uniforms: Record<string, THREE.IUniform>): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: fragment,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.castShadow = false; m.receiveShadow = false;
  return m;
}
export type Person = {
  group: THREE.Group; hips: THREE.Group; torso: THREE.Mesh; chest: THREE.Mesh;
  head: THREE.Group; armL: THREE.Group; armR: THREE.Group; foreL: THREE.Group; foreR: THREE.Group;
  legL: THREE.Group; legR: THREE.Group; shinL: THREE.Group; shinR: THREE.Group;
  mats: THREE.Material[];
};
/** 簡単な人物。原点は足元、正面は +Z、高さ約1.9 */
export function person(opts: { skin?: string; top?: string; bottom?: string; hair?: string; shoes?: string } = {}): Person {
  const skin = mat(opts.skin ?? "#f2c49b", 0.55);
  const top = mat(opts.top ?? "#3e7cb1", 0.75);
  const bottom = mat(opts.bottom ?? "#33415c", 0.8);
  const hairM = mat(opts.hair ?? "#4a3226", 0.85);
  const shoeM = mat(opts.shoes ?? "#e8e3d8", 0.6);
  const group = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.98; group.add(hips);
  const pelvis = sph(0.19, bottom); pelvis.scale.set(1.15, 0.72, 0.85); hips.add(pelvis);
  const torso = cap(0.21, 0.34, top); torso.position.y = 0.34; torso.scale.set(1.12, 1, 0.8); hips.add(torso);
  const chest = sph(0.21, top); chest.position.set(0, 0.46, 0.02); chest.scale.set(1.18, 0.85, 0.82); hips.add(chest);
  const head = new THREE.Group(); head.position.y = 0.78; hips.add(head);
  const skull = sph(0.165, skin); skull.scale.set(0.92, 1.08, 0.98); head.add(skull);
  const hair = sph(0.172, hairM); hair.scale.set(0.96, 1.02, 1.0); hair.position.set(0, 0.045, -0.028); head.add(hair);
  const face = sph(0.15, skin); face.scale.set(0.88, 1.0, 0.9); face.position.set(0, -0.02, 0.045); head.add(face);
  const eyeM = mat("#26221f", 0.4);
  for (const sx of [-1, 1]) { const e = sph(0.016, eyeM, 12, 10); e.position.set(sx * 0.055, 0.01, 0.155); head.add(e); }
  const armL = limb(hips, -0.27, 0.52, 0, 0.065, 0.34, top);
  const armR = limb(hips, 0.27, 0.52, 0, 0.065, 0.34, top);
  const foreL = limb(armL, 0, -0.34, 0, 0.052, 0.32, skin);
  const foreR = limb(armR, 0, -0.34, 0, 0.052, 0.32, skin);
  for (const f of [foreL, foreR]) { const hand = sph(0.06, skin); hand.position.y = -0.34; f.add(hand); }
  const legL = limb(group, -0.13, 0.98, 0, 0.085, 0.46, bottom);
  const legR = limb(group, 0.13, 0.98, 0, 0.085, 0.46, bottom);
  const shinL = limb(legL, 0, -0.46, 0, 0.065, 0.44, bottom);
  const shinR = limb(legR, 0, -0.46, 0, 0.065, 0.44, bottom);
  for (const s of [shinL, shinR]) {
    const foot = box(0.11, 0.06, 0.27, shoeM); foot.position.set(0, -0.47, 0.06); s.add(foot);
  }
  return { group, hips, torso, chest, head, armL, armR, foreL, foreR, legL, legR, shinL, shinR,
    mats: [skin, top, bottom, hairM, shoeM, eyeM] };
}
export type Cloth = { mesh: THREE.Mesh; deform(fn: (x: number, y: number, u: number, v: number) => [number, number, number]): void };
/** 変形できる布。u:左0→右1、v:上0→下1、原点は上辺中央 */
export function cloth(w: number, h: number, material: THREE.Material, segX = 30, segY = 22): Cloth {
  const geo = new THREE.PlaneGeometry(w, h, segX, segY);
  const base = (geo.attributes.position as THREE.BufferAttribute).array.slice();
  const m = mesh(geo, material); m.castShadow = true;
  return { mesh: m, deform(fn) {
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3]!, by = base[i * 3 + 1]!;
      const u = bx / w + 0.5, v = 0.5 - by / h;
      const [x, y, z] = fn(bx, by, u, v);
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  } };
}
export function weaveTex(base: string, stripe: string, cell = 32): THREE.CanvasTexture {
  const tex = canvasTex(256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    g.fillStyle = stripe;
    for (let i = 0; i < 256; i += cell * 2) { g.fillRect(i, 0, cell, 256); g.fillRect(0, i, 256, cell); }
    g.globalAlpha = 0.16; g.fillStyle = "#000000";
    for (let i = 0; i < 256; i += 4) { g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); }
    g.globalAlpha = 1;
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
export { fmt };


export function createSubject(): Subject {
  const group = new THREE.Group();
  const ledge = box(1.5, 1.2, 1.5, mat("#3d405b", 0.8)); put(group, ledge, -2.3, 0.6, 0);
  // 台からマットへ下る段差(落下の高さと着地位置の目安)
  const step1 = box(0.55, 0.8, 1.5, mat("#4a4e69", 0.85)); put(group, step1, -1.28, 0.4, 0);
  const step2 = box(0.55, 0.42, 1.5, mat("#565b7a", 0.85)); put(group, step2, -0.78, 0.21, 0);
  const mat2 = box(3.4, 0.14, 1.7, mat("#1f7a6d", 0.9)); put(group, mat2, 0.75, 0.07, 0);
  const p = person({ top: "#ffd166", bottom: "#e07a5f", hair: "#26221f" });
  p.mats.forEach((m) => { (m as THREE.MeshStandardMaterial).transparent = true; });
  group.add(p.group);
  const clampDeg = (deg: number, lo: number, hi: number, on: boolean) =>
    (on ? clamp(deg, lo, hi) : deg) * Math.PI / 180;
  return { group,
    update(t, on) {
      const u = ph(t);
      // 0-0.12 台の上でよろける / 0.12-0.42 落下 / 0.42-0.62 転がり / 0.62-0.9 静止 / 0.9-1 フェード
      const fall = seg(u, 0.12, 0.42);
      const roll = seg(u, 0.42, 0.62);
      const x = lerp(-2.3, 0.4, easeIO(fall)) + roll * 0.9;
      const y = u < 0.12 ? 1.2 : lerp(1.2, 0.52, fall * fall) + Math.sin(roll * Math.PI) * 0.12;
      p.group.position.set(x, Math.max(y, 0.5), 0);
      p.group.rotation.z = -fall * 1.45 - roll * 0.28 + Math.sin(u * TAU * 3) * 0.02 * (u < 0.12 ? 1 : 0);
      p.group.rotation.y = roll * 0.85;   // 静止時に肘・膝の曲がりが正面から読める向き
      const flail = Math.sin(u * TAU * 5) * (fall * (1 - roll * 0.7));
      const settle = seg(u, 0.5, 0.75);
      const elbowRaw = lerp(flail * 70, 195, settle);   // 制限は -140..0(屈曲は負)
      const kneeRaw = lerp(-flail * 60, -125, settle);  // 制限は 0..130
      p.foreR.rotation.x = clampDeg(-elbowRaw, -140, 0, on);
      p.foreL.rotation.x = clampDeg(-elbowRaw * 0.8 - 20, -140, 0, on);
      p.shinR.rotation.x = clampDeg(-kneeRaw, 0, 130, on);
      p.shinL.rotation.x = clampDeg(-kneeRaw * 0.75 + 15, 0, 130, on);
      p.armR.rotation.z = -0.4 - fall * 1.6 + flail * 0.3;
      p.armL.rotation.z = 0.4 + fall * 1.2 - flail * 0.3;
      p.legR.rotation.x = flail * 0.5 + settle * 0.35;
      p.legL.rotation.x = -flail * 0.5 - settle * 0.2;
      p.head.rotation.z = settle * 0.5;
      const fade = u > 0.9 ? 1 - seg(u, 0.9, 0.99) : seg(u, 0, 0.03);
      p.mats.forEach((m) => { (m as THREE.MeshStandardMaterial).opacity = fade; });
      p.group.visible = fade > 0.01;
    },
    hud(t, on) {
      const u = ph(t);
      const settle = seg(u, 0.5, 0.75);
      const elbow = on ? Math.min(140, 195 * settle) : 195 * settle;
      const stage = u < 0.12 ? "よろける" : u < 0.42 ? "落下" : u < 0.62 ? "転がり" : "静止";
      return { tag: on ? "可動域の端で止まるラグドール" : "関節が逆向きに折れるラグドール",
        lines: [`局面 ${stage} · 肘の屈曲 ${fmt.deg(elbow)}`,
          on ? "肘 -140°〜0° · 膝 0°〜130° で制限" : "制限なし"] };
    } };
}

