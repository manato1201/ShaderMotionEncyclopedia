/* ジャンプカット（同じ構図で時間を跳ばす）（Three.js）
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
  // 部屋: 壁・窓・時計・椅子
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 3.6), std("#cfc4ae", 0.95));
  wall.position.set(0, 1.8, -1.15); wall.receiveShadow = true; group.add(wall);
  group.add(box(1.5, 1.9, 0.08, "#8fa8b8", -2.2, 1.95, -1.1));
  group.add(box(1.62, 0.08, 0.1, "#5a4a38", -2.2, 2.94, -1.08));
  group.add(box(1.62, 0.08, 0.1, "#5a4a38", -2.2, 0.96, -1.08));
  const clockFace = cyl(0.44, 0.44, 0.05, "#f3ead8", 1.65, 2.5, -1.08, 36);
  clockFace.rotation.x = Math.PI / 2; group.add(clockFace);
  const hourHand = box(0.045, 0.26, 0.02, "#2a2d33", 1.65, 2.5, -1.04);
  const minHand = box(0.032, 0.38, 0.02, "#2a2d33", 1.65, 2.5, -1.03);
  hourHand.geometry.translate(0, 0.1, 0); minHand.geometry.translate(0, 0.16, 0);
  group.add(hourHand, minHand);
  // 椅子
  group.add(box(0.72, 0.08, 0.66, "#7a5a3a", 0, 0.62, 0));
  group.add(box(0.72, 0.85, 0.08, "#7a5a3a", 0, 1.1, -0.32));
  for (const [lx, lz] of [[-0.3, -0.26], [0.3, -0.26], [-0.3, 0.26], [0.3, 0.26]] as const)
    group.add(cyl(0.03, 0.03, 0.62, "#5a4230", lx, 0.31, lz, 8));
  // 人物（座り姿勢、頭・腕・脚にピボット）。残像用にも同じ作りで複製する
  const makePerson = (opacity: number) => {
    const person = new THREE.Group();
    const skin = "#e0b48f", shirt = "#4a6b8a", pants = "#3c4048";
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.42, 8, 20), std(shirt, 0.8));
    torso.position.y = 1.12; torso.scale.set(1.15, 1, 0.8); torso.castShadow = true; person.add(torso);
    const headPivot = new THREE.Group(); headPivot.position.y = 1.52;
    const head = sph(0.16, skin, 0, 0.17, 0); head.scale.y = 1.12; headPivot.add(head);
    const hair = sph(0.165, "#3a2c22", 0, 0.22, -0.03); hair.scale.set(1, 0.85, 1); headPivot.add(hair);
    person.add(headPivot);
    const mkArm = (x: number) => {
      const arm = new THREE.Group(); arm.position.set(x, 1.38, 0);
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.4, 6, 14), std(shirt, 0.8));
      m.position.y = -0.26; m.castShadow = true; arm.add(m); person.add(arm);
      return arm;
    };
    const armL = mkArm(-0.3);
    const armR = mkArm(0.3);
    for (const sx of [-0.15, 0.15]) {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.34, 6, 14), std(pants, 0.85));
      thigh.position.set(sx, 0.68, 0.24); thigh.rotation.x = Math.PI / 2 - 0.12; thigh.castShadow = true; person.add(thigh);
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.36, 6, 14), std(pants, 0.85));
      shin.position.set(sx, 0.32, 0.46); shin.castShadow = true; person.add(shin);
    }
    if (opacity < 1) {
      person.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) {
          const m = (mesh.material as THREE.MeshStandardMaterial).clone();
          m.transparent = true; m.opacity = opacity; m.depthWrite = false;
          mesh.material = m; mesh.castShadow = false;
        }
      });
    }
    group.add(person);
    return { person, headPivot, armL, armR };
  };
  const main = makePerson(1);
  // 前後のカットの残像(on のみ表示)。同じ椅子・同じ構図で姿勢だけが跳ぶことを1枚で見せる
  const ghostPrev = makePerson(0.3);
  const ghostNext = makePerson(0.3);
  // 時計の残像の針(前後20分)
  const ghostHands = ["#b5524a", "#2a7a8a"].map((c) => {
    const hand = box(0.028, 0.38, 0.015, c, 1.65, 2.5, -1.02);
    hand.geometry.translate(0, 0.16, 0);
    const m = hand.material as THREE.MeshStandardMaterial;
    m.transparent = true; m.opacity = 0.55; m.depthWrite = false;
    group.add(hand);
    return hand;
  });
  // 8 つの姿勢（頭の向き・腕・体の傾き）
  const poses = [
    { head: [0.1, 0.5], armL: -0.2, armR: -0.2, lean: 0.02, x: 0 },
    { head: [0.45, 0.1], armL: -0.9, armR: -0.25, lean: 0.14, x: 0.05 },
    { head: [0.05, -0.65], armL: -0.3, armR: -1.15, lean: -0.04, x: -0.04 },
    { head: [0.6, 0.25], armL: -1.3, armR: -1.3, lean: 0.22, x: 0.08 },
    { head: [-0.12, 0.75], armL: -0.15, armR: -0.5, lean: -0.08, x: -0.08 },
    { head: [0.35, -0.3], armL: -0.7, armR: -0.7, lean: 0.1, x: 0.03 },
    { head: [0.15, 0.0], armL: -1.5, armR: -0.2, lean: 0.05, x: 0 },
    { head: [0.5, 0.55], armL: -0.4, armR: -0.95, lean: 0.18, x: 0.06 },
  ];
  type Pose = (typeof poses)[number];
  const applyPose = (who: ReturnType<typeof makePerson>, a: Pose, b: Pose, k: number, dx: number) => {
    const mix = (x: number, y: number) => lerp(x, y, k);
    who.headPivot.rotation.set(mix(a.head[0]!, b.head[0]!), mix(a.head[1]!, b.head[1]!), 0);
    who.armL.rotation.x = mix(a.armL, b.armL);
    who.armR.rotation.x = mix(a.armR, b.armR);
    who.person.rotation.x = mix(a.lean, b.lean);
    who.person.position.x = mix(a.x, b.x) + dx;
  };
  let cut = 0;
  return { group,
    update(t, on) {
      const ph = phase(t);
      const f = ph * poses.length;
      const i0 = Math.floor(f) % poses.length;
      const i1 = (i0 + 1) % poses.length;
      const local = f - Math.floor(f);
      const k = on ? 0 : sstep(0.55, 0.95, local); // on は跳ぶ、off は滑らかに移る
      cut = i0;
      const a = poses[i0]!, b = poses[i1]!;
      applyPose(main, a, b, k, 0);
      const prev = poses[(i0 + poses.length - 1) % poses.length]!;
      ghostPrev.person.visible = on;
      ghostNext.person.visible = on;
      if (on) {
        applyPose(ghostPrev, prev, prev, 0, -0.48);
        applyPose(ghostNext, b, b, 0, 0.48);
      }
      const mins = (on ? i0 : f) * 20; // 1 カット = 20 分
      minHand.rotation.z = -mins / 60 * TAU;
      hourHand.rotation.z = -(3 + mins / 60) / 12 * TAU;
      ghostHands.forEach((hand, i) => {
        hand.visible = on;
        hand.rotation.z = -(mins + (i === 0 ? -20 : 20)) / 60 * TAU;
      });
    },
    readout(_t, on) {
      return [on ? `カット ${cut + 1} / 8 · 経過 約 ${cut * 20} 分` : "連続した時間の流れ",
              on ? "構図は同じ、姿勢だけ跳ぶ" : "姿勢が滑らかに移る"];
    } };
}
