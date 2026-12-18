/* 全身IK(Three.js)
   棚の上の光る玉へ手を伸ばす人形。on では腰が寄って沈み、体幹が傾き、反対の腕が
   釣り合いを取り、膝が曲がって重心が足の間に残る。off は体が固まったまま腕だけが
   伸び、玉に届かない。手と玉の距離を実測して HUD に出す。 */
import * as THREE from "three";

export const LOOP = 6;
const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

class Segment {
  readonly mesh: THREE.Mesh;
  private readonly up = V(0, 1, 0);
  private readonly dir = new THREE.Vector3();
  constructor(r: number, mat: THREE.Material) {
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.88, 1, 20), mat);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }
  set(a: THREE.Vector3, b: THREE.Vector3): void {
    this.dir.subVectors(b, a);
    const len = Math.max(this.dir.length(), 1e-4);
    this.mesh.position.addVectors(a, b).multiplyScalar(0.5);
    this.mesh.quaternion.setFromUnitVectors(this.up, this.dir.normalize());
    this.mesh.scale.set(1, len, 1);
  }
}

/** 2 ボーン IK: root から target へ、長さ l1+l2 の腕/脚の中間関節を返す */
function twoBone(
  root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number,
  pole: THREE.Vector3, outJoint: THREE.Vector3, outEnd: THREE.Vector3,
): void {
  const toT = target.clone().sub(root);
  const dist = Math.min(Math.max(toT.length(), Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-4);
  const dir = toT.normalize();
  outEnd.copy(root).addScaledVector(dir, dist);
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-6) perp.set(0, 0, 1);
  perp.normalize();
  outJoint.copy(root).addScaledVector(dir, a).addScaledVector(perp, h);
}

export type FullBodyIk = {
  group: THREE.Group;
  state: { handGap: number; hipShift: number };
  update(t: number, on: boolean): void;
};

export function createFullBodyIk(): FullBodyIk {
  const group = new THREE.Group();
  const state = { handGap: 0, hipShift: 0 };
  const body = new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.42 });
  const cloth = new THREE.MeshStandardMaterial({ color: "#5a3d5e", roughness: 0.7 });
  const jointMat = new THREE.MeshStandardMaterial({ color: "#8d939b", roughness: 0.5 });

  const torso = new Segment(0.155, cloth);
  const neck = new Segment(0.055, body);
  const segs = {
    upperArmL: new Segment(0.06, cloth), foreArmL: new Segment(0.05, body),
    upperArmR: new Segment(0.06, cloth), foreArmR: new Segment(0.05, body),
    thighL: new Segment(0.085, cloth), shinL: new Segment(0.065, body),
    thighR: new Segment(0.085, cloth), shinR: new Segment(0.065, body),
  };
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 32, 24), body);
  head.scale.set(0.92, 1.12, 1);
  head.castShadow = true;
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.165, 32, 20), cloth);
  pelvis.scale.set(1.15, 0.72, 0.9);
  pelvis.castShadow = true;
  const joints: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 14), jointMat);
    j.castShadow = true;
    joints.push(j);
    group.add(j);
  }
  group.add(torso.mesh, neck.mesh, head, pelvis,
    ...Object.values(segs).map((s) => s.mesh));

  // 棚と、取る目標の光る玉
  const shelfMat = new THREE.MeshStandardMaterial({ color: "#4a3520", roughness: 0.85 });
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.55), shelfMat);
  shelf.position.set(1.35, 1.92, 0);
  shelf.castShadow = true;
  shelf.receiveShadow = true;
  group.add(shelf);
  for (const dz of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.92, 0.07), shelfMat);
    leg.position.set(1.82, 0.96, dz);
    leg.castShadow = true;
    group.add(leg);
  }
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 36, 26),
    new THREE.MeshStandardMaterial({
      color: "#ffb056", emissive: "#ffb056", emissiveIntensity: 1.5, roughness: 0.3,
    }),
  );
  orb.castShadow = true;
  group.add(orb);
  // 棚の上の本(玉の隣の小物)
  const bookCols = ["#3fd8c7", "#ff6f61", "#9a8cff"];
  bookCols.forEach((hex, i) => {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.34 - i * 0.04, 0.26),
      new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 }),
    );
    book.position.set(1.62 + i * 0.11, 1.92 + 0.035 + (0.34 - i * 0.04) / 2, 0);
    book.castShadow = true;
    group.add(book);
  });

  const footL = V(-0.16, 0.03, 0.17);
  const footR = V(0.22, 0.03, -0.17);
  const tmpJ = new THREE.Vector3();
  const tmpE = new THREE.Vector3();

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 伸ばす(0.1〜0.45)→保持→戻る(0.6〜0.95)
      const smooth = (a: number, b: number, x: number): number => {
        const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
        return u * u * (3 - 2 * u);
      };
      const reach = smooth(0.08, 0.42, ph) * (1 - smooth(0.62, 0.95, ph));
      const target = V(1.02, 2.09, 0); // 玉の位置
      orb.position.copy(target);
      orb.scale.setScalar(1 + Math.sin(ph * Math.PI * 4) * 0.05);

      // on: 腰が目標へ寄って沈み、体幹が傾く。off: 腰も体幹も不動
      const k = on ? reach : 0;
      const hip = V(-0.05 + k * 0.34, 0.94 - k * 0.13, 0);
      const lean = k * 0.52; // 目標側へ倒れる
      const chest = V(hip.x + Math.sin(lean) * 0.54, hip.y + Math.cos(lean) * 0.54, 0);
      const headP = V(chest.x + Math.sin(lean * 0.55) * 0.3, chest.y + Math.cos(lean * 0.55) * 0.3, 0);
      state.hipShift = k * 0.34;

      const shR = V(chest.x, chest.y - 0.03, -0.2);
      const shL = V(chest.x, chest.y - 0.03, 0.2);
      // 右手: 玉へ IK。届くかどうかは体の寄りで決まる
      const handGoal = V(
        0.32 + reach * (target.x - 0.32),
        0.85 + reach * (target.y - 0.85),
        -0.24 + reach * 0.24,
      );
      twoBone(shR, handGoal, 0.34, 0.34, V(0.2, -1, -0.4), tmpJ, tmpE);
      const elR = tmpJ.clone();
      const haR = tmpE.clone();
      state.handGap = haR.distanceTo(target);
      // 左手: on では反対側へ開いて釣り合い、off は体の横で不動
      const haLGoal = V(
        -0.05 - k * 0.55,
        0.82 + k * 0.34,
        0.3 + k * 0.22,
      );
      twoBone(shL, haLGoal, 0.34, 0.34, V(-0.3, -1, 0.4), tmpJ, tmpE);
      const elL = tmpJ.clone();
      const haL = tmpE.clone();
      // 脚: 足は固定、腰の移動に合わせて膝が曲がる(両状態とも IK)
      const hipL = V(hip.x, hip.y - 0.04, 0.11);
      const hipR = V(hip.x, hip.y - 0.04, -0.11);
      twoBone(hipL, footL, 0.46, 0.46, V(1, 0.15, 0.25), tmpJ, tmpE);
      const knL = tmpJ.clone();
      twoBone(hipR, footR, 0.46, 0.46, V(1, 0.15, -0.25), tmpJ, tmpE);
      const knR = tmpJ.clone();

      torso.set(hip, chest);
      neck.set(chest, headP);
      head.position.copy(headP);
      pelvis.position.copy(hip);
      segs.upperArmR.set(shR, elR); segs.foreArmR.set(elR, haR);
      segs.upperArmL.set(shL, elL); segs.foreArmL.set(elL, haL);
      segs.thighL.set(hipL, knL); segs.shinL.set(knL, footL);
      segs.thighR.set(hipR, knR); segs.shinR.set(knR, footR);
      const jp = [shL, shR, elL, elR, hipL, hipR, knL, knR];
      joints.forEach((j, i) => j.position.copy(jp[i]!));
    },
  };
}
