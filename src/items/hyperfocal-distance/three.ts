/* 過焦点距離(近景から遠景までピント)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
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
  const layer = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, z: number, w = 7.4, h = 4.2) => {
    const tex = canvasTex(1024, 576, draw);
    const uniforms: Record<string, THREE.IUniform> = { uTex: { value: tex }, uBlur: { value: 0 } };
    const m = shaderPlane(w, h, [
      "uniform sampler2D uTex; uniform float uBlur; varying vec2 vUv;",
      "void main(){",
      "  vec2 px = uBlur / vec2(1024.0, 576.0);",
      "  vec4 c = texture2D(uTex, vUv) * 0.28;",
      "  c += texture2D(uTex, vUv + vec2(px.x, 0.0)) * 0.12;",
      "  c += texture2D(uTex, vUv - vec2(px.x, 0.0)) * 0.12;",
      "  c += texture2D(uTex, vUv + vec2(0.0, px.y)) * 0.12;",
      "  c += texture2D(uTex, vUv - vec2(0.0, px.y)) * 0.12;",
      "  c += texture2D(uTex, vUv + px) * 0.06;",
      "  c += texture2D(uTex, vUv - px) * 0.06;",
      "  c += texture2D(uTex, vUv + vec2(px.x, -px.y)) * 0.06;",
      "  c += texture2D(uTex, vUv + vec2(-px.x, px.y)) * 0.06;",
      "  if (c.a < 0.02) discard;",
      "  gl_FragColor = vec4(c.rgb / max(c.a, 0.001), c.a);",
      "}",
    ].join("\n"), uniforms);
    (m.material as THREE.ShaderMaterial).transparent = true;
    m.position.set(0, 1.85, z);
    group.add(m);
    return uniforms;
  };
  const farU = layer((g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#8ecae6"); grad.addColorStop(0.65, "#d8f0f7"); grad.addColorStop(1, "#eaf6ec");
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffd166"; g.beginPath(); g.arc(830, 105, 52, 0, TAU); g.fill();
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (const [cx, cy, s] of [[180, 90, 1], [430, 65, 0.7], [660, 120, 0.85]] as const) {
      for (const [dx, dy, r] of [[0, 0, 42], [44, 8, 32], [-46, 10, 30]] as const) {
        g.beginPath(); g.ellipse(cx + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.55, 0, 0, TAU); g.fill();
      }
    }
    g.fillStyle = "#5b7fa6";
    g.beginPath(); g.moveTo(0, 400); g.lineTo(230, 170); g.lineTo(430, 400); g.closePath(); g.fill();
    g.fillStyle = "#476b8f";
    g.beginPath(); g.moveTo(300, 400); g.lineTo(560, 130); g.lineTo(800, 400); g.closePath(); g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath(); g.moveTo(505, 185); g.lineTo(560, 130); g.lineTo(618, 188); g.lineTo(578, 172); g.lineTo(548, 196); g.lineTo(528, 170); g.closePath(); g.fill();
    g.fillStyle = "#6a8caf";
    g.beginPath(); g.moveTo(650, 400); g.lineTo(880, 220); g.lineTo(1024, 400); g.closePath(); g.fill();
    // 山肌の陰影(稜線から下る面)
    g.fillStyle = "rgba(38,58,84,0.35)";
    g.beginPath(); g.moveTo(560, 130); g.lineTo(800, 400); g.lineTo(560, 400); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(230, 170); g.lineTo(430, 400); g.lineTo(230, 400); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(560, 150 + i * 34); g.lineTo(640 + i * 18, 400); g.stroke(); }
    g.fillStyle = "#7fb069"; g.fillRect(0, 400, w, h - 400);
  }, -1.5);
  const midU = layer((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#5e8c4a"; g.beginPath(); g.ellipse(512, 640, 760, 190, 0, 0, TAU); g.fill();
    const tree = (x: number, y: number, s: number) => {
      g.fillStyle = "#5b4632"; g.fillRect(x - 9 * s, y, 18 * s, 90 * s);
      g.fillStyle = "#2d6a4f";
      for (const [dx, dy, r] of [[0, -70, 62], [-48, -30, 46], [48, -30, 46]] as const) {
        g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill();
      }
    };
    tree(180, 430, 1.15); tree(330, 455, 0.8); tree(790, 440, 1.0); tree(920, 465, 0.7);
    // 小屋
    g.fillStyle = "#e8dcc3"; g.fillRect(520, 365, 180, 115);
    g.fillStyle = "#b5524a"; g.beginPath(); g.moveTo(500, 368); g.lineTo(610, 292); g.lineTo(720, 368); g.closePath(); g.fill();
    g.fillStyle = "#4a3524"; g.fillRect(588, 415, 44, 65);
    g.fillStyle = "#ffd166"; g.fillRect(540, 392, 32, 32); g.fillRect(650, 392, 32, 32);
    g.strokeStyle = "rgba(74,53,36,0.6)"; g.lineWidth = 4;
    g.strokeRect(540, 392, 32, 32); g.strokeRect(650, 392, 32, 32);
    void w; void h;
  }, -0.75);
  const nearU = layer((g, w, h) => {
    g.clearRect(0, 0, w, h);
    const flower = (x: number, y: number, s: number, color: string) => {
      g.strokeStyle = "#2d6a4f"; g.lineWidth = 7 * s;
      g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + 14 * s, y + 90 * s, x, y); g.stroke();
      g.fillStyle = color;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        g.beginPath(); g.ellipse(x + Math.cos(a) * 30 * s, y + Math.sin(a) * 30 * s, 26 * s, 17 * s, a, 0, TAU); g.fill();
      }
      g.fillStyle = "#ffd166"; g.beginPath(); g.arc(x, y, 17 * s, 0, TAU); g.fill();
    };
    flower(120, 360, 1.9, "#ef476f"); flower(250, 460, 1.25, "#f78c6b");
    flower(900, 370, 1.8, "#9a8cff"); flower(775, 470, 1.15, "#ef476f");
    flower(45, 500, 1.0, "#ffd166"); flower(975, 505, 1.05, "#f78c6b");
    g.fillStyle = "#8d939b";
    g.beginPath(); g.ellipse(430, 545, 95, 42, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(610, 558, 70, 32, 0, 0, TAU); g.fill();
  }, 0);
  const FOCAL = 24, FNUM = 8, COC = 0.03;
  const hyper = (FOCAL * FOCAL) / (FNUM * COC) / 1000; // m
  return { group,
    update(t, on) {
      const pull = ping(ph(t)); // 0=近景ピント 1=遠景ピント
      if (on) {
        nearU.uBlur!.value = 0; midU.uBlur!.value = 0; farU.uBlur!.value = 0;
      } else {
        nearU.uBlur!.value = pull * 24;
        midU.uBlur!.value = Math.abs(pull - 0.5) * 6;
        farU.uBlur!.value = (1 - pull) * 24;
      }
      group.position.x = Math.sin(ph(t) * TAU) * 0.05;
    },
    hud(t, on) {
      const pull = ping(ph(t));
      return { tag: on ? "近景から遠景まで鮮明(過焦点)" : "ピント送りで片方がぼける",
        lines: [`${FOCAL}mm · F${FNUM} · 過焦点 ${fmt.num(hyper, 1)}m`,
          on ? "被写界深度 1.2m〜∞" : `ピント位置 ${pull < 0.5 ? "近景寄り" : "遠景寄り"} ${fmt.pct(pull)}`] };
    } };
}

