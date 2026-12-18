/* 押した場所から広がるUI遷移(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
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
  const phone = new THREE.Group(); phone.position.y = 0.08; group.add(phone);
  const body = box(2.0, 3.9, 0.14, mat("#16181c", 0.45, 0.3)); put(phone, body, 0, 1.95, 0);
  const screenTex = canvasTex(512, 1024, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#35507a"); grad.addColorStop(1, "#7a5c9e");
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffffff"; g.font = "bold 64px sans-serif"; g.fillText("9:41", 36, 96);
    g.font = "30px sans-serif"; g.fillText("12月18日 木曜日", 38, 142);
  });
  const screen = mesh(new THREE.PlaneGeometry(1.82, 3.66), mat("#ffffff", 0.9, 0, { map: screenTex, emissive: "#ffffff", emissiveMap: screenTex, emissiveIntensity: 0.4 }));
  screen.castShadow = false; put(phone, screen, 0, 1.95, 0.08);
  const iconColors = ["#e07a5f", "#2a9d8f", "#e9c46a", "#7a5c9e", "#3e7cb1", "#ef476f", "#8fce6e", "#f78c6b", "#4cc9f0", "#c9a227", "#5b8c5a", "#b5524a"];
  const icons: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    const icon = box(0.34, 0.34, 0.04, mat(iconColors[i]!, 0.5));
    icon.position.set(-0.66 + col * 0.44, 2.95 - row * 0.52, 0.11);
    phone.add(icon); icons.push(icon);
  }
  const TRIGGER = new THREE.Vector2(0.66, 1.91); // 右下のアイコン
  const trigger = icons[11]!;
  const ring = mesh(new THREE.RingGeometry(0.24, 0.28, 40), glowMat("#ffffff", 2));
  ring.castShadow = false; ring.position.set(TRIGGER.x, TRIGGER.y, 0.14); phone.add(ring);
  // 開くカード
  const card = new THREE.Group(); phone.add(card);
  const cardBg = box(1.62, 2.5, 0.05, mat("#f7f5ef", 0.85)); card.add(cardBg);
  const cardHero = box(1.62, 0.95, 0.06, mat("#b5524a", 0.6)); cardHero.position.set(0, 0.78, 0.01); card.add(cardHero);
  const cardTitle = box(1.1, 0.14, 0.06, mat("#333a45", 0.8)); cardTitle.position.set(-0.14, 0.08, 0.01); card.add(cardTitle);
  for (let i = 0; i < 4; i++) {
    const line = box(1.34 - i * 0.16, 0.09, 0.06, mat("#b9bec7", 0.85));
    line.position.set(-0.05, -0.22 - i * 0.24, 0.01); card.add(line);
  }
  // カードの残像の輪郭(開く途中の大きさと位置)。起点から広がる軌跡が静止画でも読める
  const ghostFrames: THREE.LineSegments[] = [];
  for (let i = 0; i < 3; i++) {
    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.62, 2.5, 0.05)),
      new THREE.LineBasicMaterial({ color: "#ff6f61", transparent: true, opacity: 0.65 - i * 0.16 }),
    );
    phone.add(frame);
    ghostFrames.push(frame);
  }
  const openAt = (u: number) => u < 0.3 ? easeIO(u / 0.3) : u < 0.62 ? 1 : u < 0.92 ? 1 - easeIO((u - 0.62) / 0.3) : 0;
  return { group,
    update(t, on) {
      const u = ph(t);
      const open = openAt(u);
      const scale = 0.18 + open * 0.82;
      const origin = on ? TRIGGER : new THREE.Vector2(0, 2.1);
      const center = new THREE.Vector2(0, 2.1);
      card.scale.set(scale, scale, 1);
      card.position.set(
        origin.x + (center.x - origin.x) * open,
        origin.y + (center.y - origin.y) * open,
        0.16 + open * 0.05,
      );
      card.visible = open > 0.02;
      ghostFrames.forEach((frame, i) => {
        const gOpen = open * (0.32 + i * 0.24);
        const gScale = 0.18 + gOpen * 0.82;
        frame.scale.set(gScale, gScale, 1);
        frame.position.set(
          origin.x + (center.x - origin.x) * gOpen,
          origin.y + (center.y - origin.y) * gOpen,
          0.15 + gOpen * 0.05,
        );
        frame.visible = open > 0.06 && open < 0.99;
      });
      const pulse = 1 + Math.sin(u * TAU * 4) * 0.06 * (open < 0.05 ? 1 : 0);
      trigger.scale.setScalar(pulse);
      ring.scale.setScalar(1 + ping(u * 4) * 0.35);
      (ring.material as THREE.MeshStandardMaterial).opacity = 1;
      ring.visible = open < 0.92;
      phone.rotation.y = Math.sin(u * TAU) * 0.05;
    },
    hud(t, on) {
      const open = openAt(ph(t));
      return { tag: on ? "押したアイコンから広がるカード" : "中心から無関係に広がるカード",
        lines: [`開き具合 ${fmt.pct(open)} · 倍率 ${fmt.num(0.18 + open * 0.82)}`,
          on ? "変形原点 = 右下アイコン" : "変形原点 = 画面中心"] };
    } };
}

