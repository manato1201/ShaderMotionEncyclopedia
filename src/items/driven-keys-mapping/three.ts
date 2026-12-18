// 連動リグ・ドリブンキー(Three.js)
// 「握る量」という 1 つの入力(ドライバ)で、4 本の指の全関節と親指が
// それぞれの対応カーブ(比率)で連動してボールを握る。指の曲がる面が
// 横から読めるよう、手は横向き(掌は左、指はボールの上から巻き付く)。
// off は関節を一つずつ手で動かす状態で、指が順番にしか曲がらず握れない。
import * as THREE from "three";
import { TAU, clamp, phase } from "../../kit/math";

export const LOOP = 6;
/** ドライバ 0..1。1 ループで握って開く往復 */
export const driverAt = (t: number): number =>
  0.5 - 0.5 * Math.cos(phase(t, LOOP) * TAU);

/** 関節ごとの対応カーブ: ドライバ 1.0 のときの曲げ角(度)。基節・中節・末節 */
export const JOINT_RATIOS = [38, 48, 30];

/** ボールの中心(手のローカル座標)。デモ側の矢印の向き先に使う */
export const BALL_CENTER = new THREE.Vector3(0.18, 1.62, 0);

export type GripState = { driver: number; jointDeg: number[]; grip: number };
export function gripState(t: number, on: boolean): GripState {
  const d = driverAt(t);
  return {
    driver: d,
    jointDeg: JOINT_RATIOS.map((r) => (on ? r * d : 0)),
    grip: on ? d : d * 0.25,
  };
}

const dir2 = (deg: number): THREE.Vector2 => {
  const a = (deg * Math.PI) / 180;
  return new THREE.Vector2(Math.cos(a), Math.sin(a));
};

export function createGrippingHand() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#e8b48c", roughness: 0.55 });
  const sleeve = new THREE.MeshStandardMaterial({ color: "#3f6fb5", roughness: 0.8 });

  // 節(カプセル)を2点の間に置く。半径 r、両端は a・b
  const seg = (mat: THREE.Material): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1, 8, 20), mat);
    m.castShadow = true;
    group.add(m);
    return m;
  };
  const place = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3, r: number): void => {
    const d = b.clone().sub(a);
    const len = Math.max(d.length(), 1e-4);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    m.scale.set(r / 0.1, len / 1.2, r / 0.1);
  };
  const ballAt = (r: number, mat: THREE.Material): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), mat);
    m.castShadow = true;
    group.add(m);
    return m;
  };

  // 前腕と袖口(掌から左下へ)
  place(seg(skin), new THREE.Vector3(-0.5, 1.3, 0), new THREE.Vector3(-1.02, 0.78, -0.04), 0.155);
  place(seg(sleeve), new THREE.Vector3(-0.86, 0.94, -0.03), new THREE.Vector3(-1.3, 0.52, -0.06), 0.2);

  // 掌(ボールの左側)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.34, 36, 28), skin);
  palm.scale.set(0.72, 1.02, 0.55);
  palm.position.set(-0.45, 1.4, 0);
  palm.rotation.z = 0.25;
  palm.castShadow = true;
  group.add(palm);

  // 握るボール
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 40, 30),
    new THREE.MeshStandardMaterial({ color: "#2a9d8f", roughness: 0.45 }),
  );
  ball.name = "ball";
  ball.position.copy(BALL_CENTER);
  ball.castShadow = true;
  group.add(ball);
  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.302, 0.018, 10, 48),
    new THREE.MeshStandardMaterial({ color: "#e4dfd6", roughness: 0.5 }),
  );
  stripe.rotation.x = Math.PI / 2.9;
  ball.add(stripe);

  // 4本の指: 奥から手前へ少しずつずらし、巻き付きの弧が並んで見える
  const fingerZ = [-0.19, -0.065, 0.065, 0.19];
  const fingerScale = [0.92, 1.0, 0.97, 0.84];
  const lengths = [0.38, 0.3, 0.22];
  const radii = [0.068, 0.06, 0.052];
  const tipMat = new THREE.MeshStandardMaterial({ color: "#ff6f61", roughness: 0.45 });
  const fingers = fingerZ.map((z, fi) => ({
    base: new THREE.Vector3(-0.36 + (3 - fi) * 0.04, 1.72 + (3 - fi) * 0.07, z),
    scale: fingerScale[fi]!,
    segs: [seg(skin), seg(skin), seg(skin)],
    knuckles: [ballAt(0.07, skin), ballAt(0.062, skin)],
    // 指先だけレバーのノブと同じ珊瑚色(操作部と連動部の対応)
    tip: ballAt(0.058, tipMat),
  }));

  // 親指(手前側からボールの下へ回り込む)
  const thumbBase = new THREE.Vector3(-0.36, 1.22, 0.22);
  const thumbSegs = [seg(skin), seg(skin)];
  const thumbTip = ballAt(0.06, tipMat);

  /** ドライバ値 d(0..1)で手の姿勢を決める。on=全関節連動 / off=指ごとに順番 */
  function setDriver(d: number, on: boolean): void {
    fingers.forEach((finger, fi) => {
      // 開いた指の向きは斜め上(70°)。各関節の曲げが累積して巻き付く
      const bends = on
        ? JOINT_RATIOS.map((r) => r * d)
        : [38 * clamp(d * 4 - fi, 0, 1), 0, 0];
      let ang = 70;
      let p = finger.base.clone();
      finger.segs.forEach((m, ji) => {
        ang -= bends[ji]!;
        const q = p.clone();
        const step = dir2(ang).multiplyScalar(lengths[ji]! * finger.scale);
        q.x += step.x;
        q.y += step.y;
        place(m, p, q, radii[ji]!);
        if (ji < 2) finger.knuckles[ji]!.position.copy(q);
        else finger.tip.position.copy(q);
        p = q;
      });
    });
    // 親指もドライバで連動する(off ではほとんど動かない)
    const td = on ? d : 0.15 * clamp(d * 4 - 4, 0, 1);
    const tAng = [-45 + 40 * td, -20 + 60 * td];
    const tLen = [0.16, 0.12];
    let tp = thumbBase.clone();
    thumbSegs.forEach((m, ji) => {
      const q = tp.clone();
      const step = dir2(tAng[ji]!).multiplyScalar(tLen[ji]!);
      q.x += step.x;
      q.y += step.y;
      place(m, tp, q, 0.075 - ji * 0.01);
      if (ji === 1) thumbTip.position.copy(q);
      tp = q;
    });
    // 握る力でボールが少し潰れる(on のみ)
    const squash = on ? 1 - 0.08 * d : 1;
    ball.scale.set(on ? 1 + 0.04 * d : 1, squash, squash);
    ball.position.set(BALL_CENTER.x, BALL_CENTER.y - (on ? 0.03 * d : 0), 0);
  }

  return {
    group,
    setDriver,
    update(t: number, on: boolean) {
      setDriver(driverAt(t), on);
    },
  };
}
