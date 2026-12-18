/* 歩行の足裏ローリング(踵から爪先へ)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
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
  const beltTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = "#2a2d33"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#3d434d"; g.fillRect(0, 0, 26, h);
    g.fillStyle = "#ffd166"; g.fillRect(0, h / 2 - 3, 26, 6);
  });
  beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(5, 1);
  const belt = box(4.6, 0.14, 1.15, mat("#ffffff", 0.85, 0, { map: beltTex }));
  put(group, belt, 0, 0.07, 0);
  for (const sx of [-1, 1]) {
    const rail = cyl(0.03, 0.03, 2.6, mat("#8d939b", 0.4, 0.7));
    rail.rotation.z = Math.PI / 2; put(group, rail, -0.6, 1.25, sx * 0.62);
    const post = cyl(0.03, 0.03, 1.25, mat("#8d939b", 0.4, 0.7));
    put(group, post, 0.68, 0.62, sx * 0.62);
  }
  const console_ = box(0.42, 0.3, 0.9, mat("#16181c", 0.6)); put(group, console_, 0.72, 1.3, 0);
  const p = person({ top: "#2a9d8f", bottom: "#33415c" });
  p.group.position.y = 0.14; p.group.rotation.y = Math.PI / 2; // +X向きに歩く
  group.add(p.group);
  // 足の支点表示用の小さな光点(踵/爪先)
  const pivots: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const dot = sph(0.035, glowMat("#ffd166", 2.4), 14, 10);
    dot.castShadow = false; group.add(dot); pivots.push(dot);
  }
  const gait = (phase: number) => {
    // phase 0..1: 0=踵接地 0.5=爪先離地 1=次の踵接地
    const swing = phase > 0.5;
    const hip = Math.sin(phase * TAU) * 0.55;
    const knee = swing ? Math.sin((phase - 0.5) * TAU) * 0.85 + 0.1 : 0.12 + Math.sin(phase * TAU * 2) * 0.06;
    return { hip, knee, swing };
  };
  return { group,
    update(t, on) {
      const u = ph(t);
      beltTex.offset.x = -(u * 5) % 1;
      p.hips.position.y = 0.98 + Math.abs(Math.sin(u * TAU * 2)) * 0.035;
      p.hips.rotation.z = Math.sin(u * TAU * 2) * 0.05;
      const legs = [
        { leg: p.legL, shin: p.shinL, phase: u, side: -0.13 },
        { leg: p.legR, shin: p.shinR, phase: (u + 0.5) % 1, side: 0.13 },
      ];
      legs.forEach(({ leg, shin, phase, side }, i) => {
        const g = gait(phase);
        leg.rotation.x = g.hip;
        shin.rotation.x = g.knee;
        // 足首(すねの子ではなく、すね回転に足の角度を足す簡易表現として shin の先に付けた靴は固定)
        const footPitch = on
          ? (phase < 0.12 ? lerp(0.5, 0, phase / 0.12)
            : phase < 0.38 ? 0
            : phase < 0.5 ? lerp(0, -0.85, (phase - 0.38) / 0.12)
            : lerp(-0.85, 0.5, (phase - 0.5) / 0.5))
          : Math.sin(phase * TAU) * 0.18;
        shin.rotation.x = g.knee + footPitch * 0.55;
        // 支点の光点: 接地期に踵→爪先へ
        const dot = pivots[i]!;
        const stance = phase < 0.5;
        dot.visible = stance;
        if (stance) {
          const px = on ? lerp(-0.16, 0.2, phase / 0.5) : 0;
          const footX = Math.sin(g.hip) * 0.85;
          dot.position.set(footX + px * 0.6, 0.16, -side);
        }
      });
      p.armL.rotation.x = Math.sin(u * TAU * 2) * 0.5;
      p.armR.rotation.x = -Math.sin(u * TAU * 2) * 0.5;
      p.foreL.rotation.x = -0.5; p.foreR.rotation.x = -0.5;
    },
    hud(t, on) {
      const phase = ph(t);
      const pivotName = phase < 0.12 ? "踵" : phase < 0.38 ? "足裏" : phase < 0.5 ? "爪先" : "遊脚";
      return { tag: on ? "支点が踵から爪先へ移る歩行" : "足首だけで回して爪先が滑る歩行",
        lines: [`左足の支点 ${on ? pivotName : "足首固定"} · ベルト速度 1.1`,
          on ? "接地中は足が地面に張り付く" : "接地中も足が滑る"] };
    } };
}

