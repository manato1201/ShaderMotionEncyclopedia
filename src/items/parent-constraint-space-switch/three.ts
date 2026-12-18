/* 持ち物の追従先切替(手から机へ)(Three.js) — 実物の場面を組み、update(t, on) だけで絵を決める。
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
  const table = (x: number) => {
    const top = box(1.15, 0.08, 0.9, mat("#8a6a4a", 0.8)); put(group, top, x, 0.92, 0.55);
    for (const dx of [-0.48, 0.48]) for (const dz of [-0.35, 0.35]) {
      const leg = box(0.07, 0.92, 0.07, mat("#5b4632", 0.85)); put(group, leg, x + dx, 0.46, 0.55 + dz);
    }
  };
  table(-1.35); table(1.35);
  const p = person({ top: "#3e7cb1", bottom: "#33415c" });
  p.group.position.set(0, 0, -0.25); p.group.scale.setScalar(1.12); group.add(p.group);
  // マグカップ
  const mug = new THREE.Group(); group.add(mug);
  const cup = cyl(0.11, 0.09, 0.2, phys("#e63946", { roughness: 0.3 })); put(mug, cup, 0, 0.1, 0);
  const coffee = cyl(0.095, 0.095, 0.015, mat("#3a2417", 0.35)); put(mug, coffee, 0, 0.195, 0);
  const handle = mesh(new THREE.TorusGeometry(0.07, 0.018, 10, 24, Math.PI), phys("#e63946", { roughness: 0.3 }));
  handle.rotation.z = -Math.PI / 2; put(mug, handle, 0.12, 0.1, 0);
  mug.scale.setScalar(1.4);
  // 手から机へ移る軌跡の残像
  const mugGhosts: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const ghost = mug.clone(true);
    ghost.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
        const m = (mesh.material as THREE.Material).clone();
        m.transparent = true;
        m.opacity = 0.34 - i * 0.07;
        mesh.material = m;
      }
    });
    mugGhosts.push(ghost);
    group.add(ghost);
  }
  const A = new THREE.Vector3(-1.35, 0.96, 0.55);
  const B = new THREE.Vector3(1.35, 0.96, 0.55);
  const HOME = new THREE.Vector3(0.42, 0.95, 0.15);
  // 手の目標位置の台本(u: 0..1)。掴む0.14、置く0.42、戻り掴む0.64、戻り置く0.92
  const handAt = (u: number): THREE.Vector3 => {
    const keys: [number, THREE.Vector3][] = [
      [0, HOME], [0.10, A.clone().add(new THREE.Vector3(0, 0.28, 0))],
      [0.16, A.clone().add(new THREE.Vector3(0, 0.13, 0))],
      [0.26, new THREE.Vector3(-0.9, 1.75, 0.5)],
      [0.36, B.clone().add(new THREE.Vector3(0, 0.3, 0))],
      [0.42, B.clone().add(new THREE.Vector3(0, 0.13, 0))],
      [0.52, HOME], [0.60, B.clone().add(new THREE.Vector3(0, 0.28, 0))],
      [0.66, B.clone().add(new THREE.Vector3(0, 0.13, 0))],
      [0.76, new THREE.Vector3(0.9, 1.75, 0.5)],
      [0.86, A.clone().add(new THREE.Vector3(0, 0.3, 0))],
      [0.92, A.clone().add(new THREE.Vector3(0, 0.13, 0))],
      [1, HOME],
    ];
    for (let i = 1; i < keys.length; i++) {
      if (u <= keys[i]![0]) {
        const [u0, p0] = keys[i - 1]!, [u1, p1] = keys[i]!;
        return p0.clone().lerp(p1, easeIO(clamp((u - u0) / (u1 - u0))));
      }
    }
    return HOME.clone();
  };
  const holding = (u: number) => (u > 0.16 && u < 0.42) || (u > 0.66 && u < 0.92);
  const mugAt = (u: number, on: boolean, handPos?: THREE.Vector3): THREE.Vector3 => {
    if (holding(u)) {
      const hand = handPos ?? handAt(u);
      if (!on && ((u > 0.16 && u < 0.24) || (u > 0.66 && u < 0.74))) {
        return hand.clone().add(new THREE.Vector3(0.55, -0.35, 0.3)); // 記録忘れの跳び
      }
      const carried = hand.clone().add(new THREE.Vector3(0, -0.13, 0));
      const graspBlend = u < 0.5 ? seg(u, 0.16, 0.21) : seg(u, 0.66, 0.71);
      const placeBlend = u < 0.5 ? 1 - seg(u, 0.37, 0.42) : 1 - seg(u, 0.87, 0.92);
      const w = Math.min(graspBlend, placeBlend);
      const tablePos = (u < 0.5 ? (u < 0.29 ? A : B) : (u < 0.79 ? B : A)).clone();
      return tablePos.lerp(carried, clamp(w));
    }
    const onB = u >= 0.42 && u <= 0.66;
    const base = (onB ? B : A).clone();
    if (!on && ((u > 0.42 && u < 0.5) || (u > 0.92 && u < 1.0))) {
      base.add(new THREE.Vector3(onB ? -0.6 : 0.6, 0.4, -0.25));
    }
    return base;
  };
  const SHOULDER = new THREE.Vector3(0.27, 1.5, -0.25);
  const L1 = 0.34, L2 = 0.4;
  return { group,
    update(t, on) {
      const u = ph(t);
      const hand = handAt(u);
      // 右腕の2ボーンIK(肩から手へ)
      const d = hand.clone().sub(SHOULDER);
      const dist = clamp(d.length(), 0.15, L1 + L2 - 0.02);
      const dir = d.clone().normalize();
      const cosA = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
      const elbowBend = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1));
      p.armR.rotation.set(0, 0, 0);
      p.armR.rotation.x = Math.atan2(-dir.z, -dir.y) ;
      p.armR.rotation.z = Math.atan2(dir.x, -dir.y) - Math.acos(cosA) * 0.55;
      p.foreR.rotation.x = -elbowBend * 0.85;
      p.armL.rotation.z = 0.18; p.foreL.rotation.x = -0.35;
      p.hips.rotation.y = clamp(hand.x * 0.22, -0.4, 0.4);
      p.hips.position.x = clamp(hand.x * 0.16, -0.24, 0.24);
      p.head.rotation.y = clamp(hand.x * 0.3, -0.55, 0.55);
      group.updateMatrixWorld(true);
      const handPos = p.foreR.localToWorld(new THREE.Vector3(0, -0.36, 0));
      mug.position.copy(mugAt(u, on, handPos));
      // 残像は台本の軌跡を現在のカップ位置へ寄せて置く(軌跡の形は台本どおり)
      const offset = mug.position.clone().sub(mugAt(u, on));
      mugGhosts.forEach((ghost, i) => {
        const gu = ((u - (i + 1) * 0.018) % 1 + 1) % 1;
        ghost.position.copy(mugAt(gu, on).add(offset));
      });
    },
    hud(t, on) {
      const u = ph(t);
      const parent = holding(u) ? "手" : "机";
      const m = mugAt(u, on);
      return { tag: on ? "切替時もカップがその場に留まる" : "切替の瞬間にカップが跳ぶ",
        lines: [`追従先 ${parent} · カップ (${fmt.num(m.x)}, ${fmt.num(m.y)})`,
          on ? "切替時に相対位置を記録" : "相対位置の記録なし"] };
    } };
}

