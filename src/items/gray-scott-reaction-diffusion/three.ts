/* 反応拡散の斑点模様(グレイ・スコット)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
   位相は t / 8 の小数部で、時間の係数は整数周期なのでループの頭と尻が一致する。 */

import * as THREE from "three";
import { fmt } from "../../kit/hud";

export const LOOP = 8;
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
  const N = 96, FRAMES = 24, STEPS = 4200;
  // グレイ・スコット系を事前計算してコマを焼く
  let a = new Float32Array(N * N).fill(1);
  let b = new Float32Array(N * N).fill(0);
  let rngState = 987654321;
  const rnd = () => { rngState = (rngState * 1103515245 + 12345) & 0x7fffffff; return rngState / 0x7fffffff; };
  // 種が多すぎると物質Aを食い尽くして模様が消える(実測: 64か所では全滅)。
  // 8か所・半径2〜3から、斑点が分岐して面を埋める迷路状に育つ
  for (let s = 0; s < 8; s++) {
    const cx = Math.floor(rnd() * N), cy = Math.floor(rnd() * N), r = 2 + Math.floor(rnd() * 2);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const i = ((cy + y + N) % N) * N + ((cx + x + N) % N);
      b[i] = 1;
    }
  }
  const F = 0.037, K = 0.06, DA = 1.0, DB = 0.5;   // GLSL/HLSL/VEXタブと同じ、斑点が分岐して広がる領域
  const snapshots: Float32Array[] = [];
  const perFrame = Math.floor(STEPS / FRAMES);
  let na = new Float32Array(N * N), nb = new Float32Array(N * N);
  for (let f = 0; f < FRAMES; f++) {
    for (let step = 0; step < perFrame; step++) {
      for (let y = 0; y < N; y++) {
        const yu = ((y + 1) % N) * N, yd = ((y - 1 + N) % N) * N, yc = y * N;
        for (let x = 0; x < N; x++) {
          const i = yc + x;
          const xl = x === 0 ? N - 1 : x - 1, xr = x === N - 1 ? 0 : x + 1;
          const lapA = a[yc + xr]! + a[yc + xl]! + a[yu + x]! + a[yd + x]! - 4 * a[i]!;
          const lapB = b[yc + xr]! + b[yc + xl]! + b[yu + x]! + b[yd + x]! - 4 * b[i]!;
          const abb = a[i]! * b[i]! * b[i]!;
          na[i] = a[i]! + (DA * lapA * 0.16 - abb + F * (1 - a[i]!));
          nb[i] = b[i]! + (DB * lapB * 0.16 + abb - (K + F) * b[i]!);
        }
      }
      const ta = a; a = na; na = ta;
      const tb = b; b = nb; nb = tb;
    }
    snapshots.push(b.slice());
  }
  const canvas = document.createElement("canvas"); canvas.width = N; canvas.height = N;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("2D canvas が使えない");
  const img = ctx.createImageData(N, N);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const uniforms: Record<string, THREE.IUniform> = {
    uTex: { value: tex }, uOn: { value: 1 }, uFade: { value: 0 },
  };
  const panel = shaderPlane(5.0, 4.35, [
    "uniform sampler2D uTex; uniform float uOn; uniform float uFade; varying vec2 vUv;",
    "void main(){",
    "  float v = texture2D(uTex, vUv).r;",
    "  vec3 base = vec3(0.93, 0.87, 0.72);",
    "  vec3 spot = mix(vec3(0.02, 0.20, 0.32), vec3(0.05, 0.35, 0.42), v);",
    "  vec3 col = mix(base, spot, smoothstep(0.03, 0.13, v));",
    "  col *= 0.93 + 0.07 * sin(vUv.x * 10.3 - 5.15);", // 布のひだの陰影(ジオメトリの波と同位相)
    "  col = mix(vec3(0.55, 0.58, 0.62), col, uOn);",
    "  col = mix(col, vec3(0.96, 0.93, 0.86), uFade * 0.85);",
    "  float vig = smoothstep(1.25, 0.45, length(vUv - 0.5) * 1.6);",
    "  gl_FragColor = vec4(col * (0.75 + 0.25 * vig), 1.0);",
    "}",
  ].join("\n"), uniforms);
  // 平らな板ではなく、ひだのある布として吊るす(動物の模様・布の柄の元になる見せ方)
  const clothGeo = new THREE.PlaneGeometry(5.0, 4.35, 64, 48);
  const cp = clothGeo.attributes.position!;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i);
    cp.setZ(i, Math.sin(x * 2.05) * 0.11 * (1 - (y + 2.175) / 4.35 * 0.55));
  }
  clothGeo.computeVertexNormals();
  panel.geometry.dispose();
  panel.geometry = clothGeo;
  put(group, panel, 0, 1.95, -0.6);
  const rod = cyl(0.045, 0.045, 5.5, mat("#6b4a2f", 0.7));
  rod.rotation.z = Math.PI / 2;
  put(group, rod, 0, 4.18, -0.6);
  for (const sx of [-2.78, 2.78]) put(group, sph(0.09, mat("#8a5a34", 0.6)), sx, 4.18, -0.6);
  let lastFrame = -1;
  const drawFrame = (f: number) => {
    if (f === lastFrame) return;
    lastFrame = f;
    const snap = snapshots[f]!;
    for (let i = 0; i < N * N; i++) {
      const v = Math.round(clamp(snap[i]! * 2.4) * 255);
      img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    tex.needsUpdate = true;
  };
  drawFrame(0);
  return { group,
    update(t, on) {
      const u = ph(t);
      const f = Math.min(FRAMES - 1, Math.floor(u * FRAMES));
      drawFrame(f);
      uniforms.uOn!.value = on ? 1 : 0;
      uniforms.uFade!.value = Math.min(1, smooth(0.93, 1.0, u) + (1 - smooth(0.0, 0.07, u)));
      panel.position.z = -0.6 + Math.sin(u * TAU) * 0.05;
    },
    hud(t, on) {
      const f = Math.min(FRAMES - 1, Math.floor(ph(t) * FRAMES));
      return { tag: on ? "斑点が分岐して面を埋める反応拡散" : "均一な濃度のまま",
        lines: [`格子 ${N}×${N} · F ${F} · k ${K}`,
          on ? `計算コマ ${f + 1} / ${FRAMES}` : "反応なし"] };
    } };
}

