/* 雪面・メタリック塗装の瞬き(微小面の閃き)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
   位相は t / 4 の小数部で、時間の係数は整数周期なのでループの頭と尻が一致する。 */

import * as THREE from "three";
import { fmt } from "../../kit/hud";

export const LOOP = 4;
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
  const snowM = phys("#5f83b0", { roughness: 0.55, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const drifts: [number, number, number, number, number][] = [
    [0, -0.85, -0.4, 3.4, 1.5], [-2.6, -0.95, -1.6, 2.3, 1.2], [2.7, -1.0, -1.4, 2.5, 1.25], [0.4, -1.15, 1.6, 3.0, 1.05],
  ];
  for (const [x, y, z, sx, sy] of drifts) {
    const d = sph(1, snowM, 48, 32); d.scale.set(sx, sy, sx * 0.62); put(group, d, x, y, z);
  }
  const pine = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    const trunk = cyl(0.05, 0.07, 0.5, mat("#4a3524", 0.95)); put(g, trunk, 0, 0.25, 0);
    for (let i = 0; i < 3; i++) {
      const c = cone(0.55 - i * 0.13, 0.85, mat("#1f5130", 0.9)); put(g, c, 0, 0.75 + i * 0.42, 0);
      const capSnow = cone(0.4 - i * 0.1, 0.4, snowM); put(g, capSnow, 0, 0.95 + i * 0.42, 0);
    }
    g.position.set(x, 0.32, z); g.scale.setScalar(s); group.add(g);
  };
  pine(-2.9, -1.7, 1.25); pine(-2.1, -2.3, 0.95); pine(2.5, -2.0, 1.35);
  pine(3.3, -1.3, 0.9); pine(-3.6, -0.8, 0.8); pine(1.7, -2.6, 0.8); pine(-1.4, -2.7, 0.7);
  // 雪だるま
  const man = new THREE.Group(); man.position.set(2.0, 0.3, -1.0); man.scale.setScalar(0.85); group.add(man);
  const b1 = sph(0.34, snowM); put(man, b1, 0, 0.3, 0);
  const b2 = sph(0.24, snowM); put(man, b2, 0, 0.78, 0);
  const nose = cone(0.045, 0.24, mat("#e07a2f", 0.6)); nose.rotation.x = Math.PI / 2; put(man, nose, 0, 0.8, 0.3);
  for (const sx of [-1, 1]) { const e = sph(0.028, mat("#26221f", 0.4), 12, 10); put(man, e, sx * 0.085, 0.88, 0.2); }
  const scarf = mesh(new THREE.TorusGeometry(0.2, 0.055, 12, 32), mat("#c0392b", 0.85));
  scarf.rotation.x = Math.PI / 2; put(man, scarf, 0, 0.6, 0);
  // 低い太陽(閃きの光源が分かる位置に置く)
  const sun = sph(0.3, glowMat("#fff0c0", 2.6), 28, 20); put(group, sun, -2.7, 2.15, -3.4);
  sun.castShadow = false;
  const halo = sph(0.62, mat("#ffe9b8", 1, 0, { transparent: true, opacity: 0.18, depthWrite: false }), 28, 20);
  put(group, halo, -2.7, 2.15, -3.45); halo.castShadow = false;
  // 閃きの点群(手前の雪丘に濃く置く)
  const N = 1400;
  const pos = new Float32Array(N * 3); const seed = new Float32Array(N);
  let rngState = 1234567;
  const rnd = () => { rngState = (rngState * 1103515245 + 12345) & 0x7fffffff; return rngState / 0x7fffffff; };
  for (let i = 0; i < N; i++) {
    const pick = rnd(); const d = drifts[pick < 0.42 ? 3 : pick < 0.72 ? 0 : pick < 0.86 ? 1 : 2]!;
    const a = rnd() * TAU, rr = Math.sqrt(rnd()) * 0.92;
    const x = d[0] + Math.cos(a) * rr * d[3] * 0.92;
    const z = d[2] + Math.sin(a) * rr * d[3] * 0.55;
    const y = d[1] + d[4] * Math.sqrt(Math.max(0, 1 - rr * rr)) + 0.015;
    pos.set([x, y, z], i * 3); seed[i] = rnd();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const uniforms: Record<string, THREE.IUniform> = { uTime: { value: 0 }, uOn: { value: 1 } };
  const pointsMat = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: [
      "attribute float aSeed; uniform float uTime; uniform float uOn; varying float vA;",
      "void main(){",
      "  float tw = fract(aSeed * 7.31 + uTime * (2.0 + floor(aSeed * 3.0)) / 4.0);",
      "  float glint = pow(max(0.0, 1.0 - abs(tw - 0.5) * 2.0), 7.0);",
      "  vA = glint * uOn;",
      "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
      "  gl_PointSize = (4.0 + glint * 15.0) * (55.0 / -mv.z) * 0.085;",
      "  gl_Position = projectionMatrix * mv;",
      "}",
    ].join("\n"),
    fragmentShader: [
      "varying float vA;",
      // 小さく鋭い星型(芯+十字の光条)。丸い塊にはしない
      "void main(){ vec2 q = gl_PointCoord - 0.5;",
      "  float core = smoothstep(0.16, 0.02, length(q));",
      "  float spikeV = smoothstep(0.04, 0.0, abs(q.x)) * smoothstep(0.5, 0.04, abs(q.y));",
      "  float spikeH = smoothstep(0.04, 0.0, abs(q.y)) * smoothstep(0.5, 0.04, abs(q.x));",
      "  float a = (core + max(spikeV, spikeH) * 0.85) * vA;",
      "  gl_FragColor = vec4(vec3(1.0, 0.96, 0.85) * 2.6, a); }",
    ].join("\n"),
  });
  const points = new THREE.Points(geo, pointsMat);
  points.castShadow = false; group.add(points);
  return { group,
    update(t, on) {
      uniforms.uTime!.value = t;
      uniforms.uOn!.value = on ? 1 : 0;
      snowM.clearcoat = on ? 0.25 : 0.85;
      group.rotation.y = Math.sin(ph(t) * TAU) * 0.06;
    },
    hud(t, on) {
      void t;
      return { tag: on ? "点状に瞬く閃きが散る雪面" : "滑らかに広がる艶だけの雪面",
        lines: [`閃き ${N}点 · 視点の揺れ ±3.4°`,
          on ? "鋭い点滅(pow 7)で個別に光る" : "クリアコートの均一な艶のみ"] };
    } };
}

