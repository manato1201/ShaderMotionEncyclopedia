/* スクロール連動UI(送る量で場面が進む)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
   位相は t / 5 の小数部で、時間の係数は整数周期なのでループの頭と尻が一致する。 */

import * as THREE from "three";
import { fmt } from "../../kit/hud";

export const LOOP = 5;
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
  const phone = new THREE.Group(); phone.position.y = 0.12; group.add(phone);
  const body = box(1.85, 3.7, 0.14, mat("#16181c", 0.45, 0.3)); put(phone, body, 0, 1.85, 0);
  const screen = box(1.66, 3.46, 0.03, mat("#f7f5ef", 0.9)); put(phone, screen, 0, 1.85, 0.08);
  const notch = box(0.5, 0.07, 0.04, mat("#16181c", 0.5)); put(phone, notch, 0, 3.52, 0.1);
  // ヒーロー(山の絵)
  const heroTex = canvasTex(512, 320, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#8ecae6"); grad.addColorStop(1, "#eaf6ec");
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffd166"; g.beginPath(); g.arc(400, 70, 40, 0, TAU); g.fill();
    g.fillStyle = "#476b8f"; g.beginPath(); g.moveTo(0, h); g.lineTo(190, 90); g.lineTo(380, h); g.closePath(); g.fill();
    g.fillStyle = "#5b7fa6"; g.beginPath(); g.moveTo(230, h); g.lineTo(410, 140); g.lineTo(w, h); g.closePath(); g.fill();
    g.fillStyle = "#ffffff"; g.font = "bold 40px sans-serif"; g.fillText("山の旅", 28, 58);
  });
  const hero = mesh(new THREE.PlaneGeometry(1.5, 0.94), mat("#ffffff", 0.9, 0, { map: heroTex, emissive: "#ffffff", emissiveMap: heroTex, emissiveIntensity: 0.35 }));
  hero.castShadow = false; phone.add(hero);
  const cards: THREE.Group[] = [];
  const cardColors = ["#e07a5f", "#2a9d8f", "#e9c46a", "#7a5c9e", "#3e7cb1"];
  for (let i = 0; i < 5; i++) {
    const card = new THREE.Group();
    const bg = box(1.46, 0.62, 0.03, mat("#ffffff", 0.85)); card.add(bg);
    const thumb = box(0.44, 0.44, 0.04, mat(cardColors[i]!, 0.6)); thumb.position.set(-0.44, 0, 0.01); card.add(thumb);
    for (let ln = 0; ln < 3; ln++) {
      const bar = box(0.72 - ln * 0.14, 0.07, 0.04, mat(ln === 0 ? "#333a45" : "#b9bec7", 0.85));
      bar.position.set(0.28, 0.16 - ln * 0.16, 0.01); card.add(bar);
    }
    card.position.z = 0.11;
    phone.add(card); cards.push(card);
  }
  const barTrack = box(0.09, 3.2, 0.02, mat("#d8d4c8", 0.9)); put(phone, barTrack, 0.74, 1.85, 0.11);
  const barFill = box(0.09, 1, 0.025, mat("#e07a5f", 0.6)); phone.add(barFill);
  const thumbBar = box(0.15, 0.62, 0.04, mat("#c24e33", 0.55)); phone.add(thumbBar);
  // スクロールバーを押さえる指(入力の手がかり)
  const finger = new THREE.Group();
  const fingerBody = cap(0.13, 0.85, mat("#e0b48f", 0.6));
  fingerBody.rotation.z = -0.5;
  fingerBody.position.set(0.28, -0.42, 0);
  finger.add(fingerBody);
  const fingertip = sph(0.135, mat("#e8c39c", 0.55));
  fingertip.scale.set(1, 1.15, 0.8);
  finger.add(fingertip);
  finger.position.z = 0.22;
  phone.add(finger);
  const header = box(1.66, 0.34, 0.04, mat("#2a2d33", 0.7)); put(phone, header, 0, 3.42, 0.1);
  return { group,
    update(t, on) {
      const scroll = ping(ph(t)); // つまみの位置(入力)
      const progress = on ? scroll : ping(ph(t) + 0.23); // offは時間で勝手に進む
      const heroScale = 1 - progress * 0.42;
      hero.scale.set(heroScale, heroScale, 1);
      hero.position.set(0, 2.95 - progress * 0.55, 0.11);
      cards.forEach((card, i) => {
        const y = 2.05 - i * 0.78 + progress * 2.6;
        card.position.y = y;
        const reveal = clamp((3.1 - y) / 0.5) * clamp((y - 0.05) / 0.4);
        card.position.x = (1 - reveal) * 0.55;
        card.visible = y > -0.1 && y < 3.35;
      });
      thumbBar.position.set(0.74, 3.15 - scroll * 2.6, 0.12);
      barFill.scale.y = Math.max(scroll * 2.6, 0.001);
      barFill.position.set(0.74, 3.45 - (scroll * 2.6) / 2, 0.115);
      finger.position.set(0.82, 3.15 - scroll * 2.6, 0.22);
      phone.rotation.y = Math.sin(ph(t) * TAU) * 0.06;
    },
    hud(t, on) {
      const scroll = ping(ph(t));
      const progress = on ? scroll : ping(ph(t) + 0.23);
      return { tag: on ? "スクロール量に進行が追従する" : "時間で勝手に進む",
        lines: [`スクロール ${fmt.pct(scroll)} · 演出の進行 ${fmt.pct(progress)}`,
          on ? "戻せば正確に逆再生される" : "つまみと演出がずれる"] };
    } };
}

