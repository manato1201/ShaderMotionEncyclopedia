// 作例から形を補間する変形・RBF(Three.js)
// 同じ骨格の腕の作例ポーズ3種(腕を上げた・肘を深く曲げた・腕を伸ばした)を
// 用意し、ドライバ点の位置から放射基底関数(RBF)の重みで肩・肘の角度と
// 力こぶの膨らみを合成して、作例にない中間のポーズを推定する。
// 手前の大きな腕が合成結果、奥の3本が作例。袖の色と足元の輪の濃さが
// 各作例の重みに対応し、合成腕の袖色も重みで混ざる。
// off は最も近い作例のポーズへそのまま跳ぶ(補間なし)。
import * as THREE from "three";
import { TAU, phase } from "../../kit/math";

export const LOOP = 10;
/** 作例のドライバ位置(三角形の頂点)と名前・袖色 */
export const EXAMPLES = [
  { name: "腕を上げた", pos: new THREE.Vector2(0, 0.95), color: "#d97706" },
  { name: "肘を深く曲げた", pos: new THREE.Vector2(-0.9, -0.55), color: "#d63c14" },
  { name: "腕を伸ばした", pos: new THREE.Vector2(0.9, -0.55), color: "#0f766e" },
] as const;
const SIGMA = 0.85;

/** 作例ポーズ: 上腕の向き・前腕の向き(度、+x 軸から反時計回り)と力こぶの膨らみ 0..1 */
const POSES = [
  { upper: 130, fore: 70, bulge: 0.55 },   // 腕を上げた(頭の上で肘を曲げる)
  { upper: -20, fore: 95, bulge: 1.0 },    // 肘を深く曲げた(力こぶ最大)
  { upper: -35, fore: -35, bulge: 0.15 },  // 腕を伸ばした(まっすぐ・細い)
] as const;

/** ドライバ点。1 ループで円を 1 周 */
export function driverPos(t: number): THREE.Vector2 {
  const a = phase(t, LOOP) * TAU;
  return new THREE.Vector2(Math.cos(a) * 0.82, Math.sin(a) * 0.82);
}

/** RBF の重み(正規化済み)。off は最近傍の作例だけ 1 */
export function rbfWeights(t: number, on: boolean): number[] {
  const d = driverPos(t);
  const raw = EXAMPLES.map((e) => {
    const dist2 = d.distanceToSquared(e.pos);
    return Math.exp(-dist2 / (2 * SIGMA * SIGMA));
  });
  if (!on) {
    const best = raw.indexOf(Math.max(...raw));
    return raw.map((_, i) => (i === best ? 1 : 0));
  }
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((w) => w / sum);
}

const UPPER_LEN = 0.56;
const FORE_LEN = 0.5;

/** 肩を原点とする腕1本。pose() で上腕・前腕の向きと力こぶの膨らみを決める */
function createArm(skin: THREE.Material, sleeveMat: THREE.MeshStandardMaterial) {
  const group = new THREE.Group();
  const seg = (mat: THREE.Material): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1, 8, 20), mat);
    m.castShadow = true;
    group.add(m);
    return m;
  };
  const place = (m: THREE.Mesh, a: THREE.Vector2, b: THREE.Vector2, r: number): void => {
    const len = Math.max(a.distanceTo(b), 1e-4);
    m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, 0);
    m.rotation.z = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
    // CapsuleGeometry(0.1, 1) の全長は 1.2。半径方向は r に合わせて縮める
    m.scale.set(r / 0.1, len / 1.2, r / 0.1);
  };
  const sleeve = seg(sleeveMat);  // 肩から上腕の半分までの袖
  const upper = seg(skin);        // 上腕(袖から肘)
  const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.1, 28, 20), skin);
  bicep.castShadow = true;
  group.add(bicep);
  const fore = seg(skin);         // 前腕
  const elbowBall = new THREE.Mesh(new THREE.SphereGeometry(0.085, 22, 16), skin);
  elbowBall.castShadow = true;
  group.add(elbowBall);
  const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.13, 26, 18), sleeveMat);
  shoulderBall.castShadow = true;
  group.add(shoulderBall);
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), skin);
  hand.scale.set(0.82, 1.18, 0.5);
  hand.castShadow = true;
  group.add(hand);
  const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), skin);
  thumb.castShadow = true;
  group.add(thumb);

  const dir = (deg: number): THREE.Vector2 => {
    const a = (deg * Math.PI) / 180;
    return new THREE.Vector2(Math.cos(a), Math.sin(a));
  };
  return {
    group,
    pose(upperDeg: number, foreDeg: number, bulge: number): void {
      const shoulder = new THREE.Vector2(0, 0);
      const elbow = dir(upperDeg).multiplyScalar(UPPER_LEN);
      const wrist = elbow.clone().addScaledVector(dir(foreDeg), FORE_LEN);
      const sleeveEnd = dir(upperDeg).multiplyScalar(UPPER_LEN * 0.45);
      place(sleeve, shoulder, sleeveEnd, 0.155);
      place(upper, sleeveEnd.clone().multiplyScalar(0.82), elbow, 0.115 + bulge * 0.03);
      // 力こぶ: 上腕の上側(肘を曲げる側)へ膨らむ楕円体
      const mid = dir(upperDeg).multiplyScalar(UPPER_LEN * 0.52);
      const side = dir(upperDeg + 90);
      bicep.position.set(mid.x + side.x * (0.04 + bulge * 0.06), mid.y + side.y * (0.04 + bulge * 0.06), 0);
      bicep.rotation.z = (upperDeg * Math.PI) / 180;
      const br = 0.09 + bulge * 0.075;
      bicep.scale.set(1.7, br / 0.1, (br * 0.92) / 0.1);
      place(fore, elbow, wrist, 0.095);
      elbowBall.position.set(elbow.x, elbow.y, 0);
      hand.position.set(wrist.x + dir(foreDeg).x * 0.08, wrist.y + dir(foreDeg).y * 0.08, 0);
      hand.rotation.z = (foreDeg * Math.PI) / 180 - Math.PI / 2;
      const th = wrist.clone().addScaledVector(dir(foreDeg + 70), 0.07);
      thumb.position.set(th.x, th.y, 0.05);
    },
  };
}

/** 腕を支えるリグのスタンド(台座と支柱)。肩の高さまで伸びる */
function createStand(height: number): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#2a2d33", roughness: 0.85 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.07, 36), mat);
  base.position.y = 0.035;
  base.castShadow = true;
  base.receiveShadow = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, height, 16), mat);
  pole.position.y = height / 2;
  pole.castShadow = true;
  g.add(base, pole);
  return g;
}

export function createRbfBlob() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: "#f0c297", roughness: 0.55 });
  const exampleSkin = new THREE.MeshStandardMaterial({ color: "#d9c6ae", roughness: 0.65 });

  // 作例の腕3本: 左=肘を深く曲げた、右=腕を伸ばした、奥中央=腕を上げた。
  // 同じ骨格・同じ大きさで並べ、合成腕と見比べられるようにする
  const spots: [number, number, number][] = [
    [0, 2.0, -1.5],       // 腕を上げた(奥中央・高く)
    [-2.0, 1.55, -0.5],   // 肘を深く曲げた(左)
    [2.0, 1.55, -0.5],    // 腕を伸ばした(右)
  ];
  const rings: THREE.Mesh[] = [];
  EXAMPLES.forEach((e, i) => {
    const sleeveMat = new THREE.MeshStandardMaterial({ color: e.color, roughness: 0.6 });
    const arm = createArm(exampleSkin, sleeveMat);
    arm.group.scale.setScalar(i === 0 ? 0.85 : 1.12);
    arm.group.position.set(spots[i]![0], spots[i]![1], spots[i]![2]);
    const p = POSES[i]!;
    arm.pose(p.upper, p.fore, p.bulge);
    group.add(arm.group);
    const stand = createStand(spots[i]![1]);
    stand.position.set(spots[i]![0], 0, spots[i]![2]);
    group.add(stand);
    // 足元の輪: 濃さと大きさがその作例の重みに対応する
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.52, 48),
      new THREE.MeshBasicMaterial({
        color: e.color, transparent: true, opacity: 0.25, side: THREE.DoubleSide,
      }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(spots[i]![0], 0.015, spots[i]![2]);
    group.add(ring);
    rings.push(ring);
  });

  // 合成結果の腕は手前中央に大きく。袖色は作例色の重み付き混合
  const mainSleeve = new THREE.MeshStandardMaterial({ color: "#e4572e", roughness: 0.55 });
  const main = createArm(skin, mainSleeve);
  main.group.scale.setScalar(1.28);
  main.group.position.set(-0.15, 1.3, 0.8);
  group.add(main.group);
  const mainStand = createStand(1.3);
  mainStand.position.set(-0.15, 0, 0.8);
  group.add(mainStand);
  const mainRing = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.66, 56),
    new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  mainRing.rotation.x = -Math.PI / 2;
  mainRing.position.set(-0.15, 0.02, 0.8);
  group.add(mainRing);

  return {
    group,
    update(t: number, on: boolean) {
      const w = rbfWeights(t, on);
      // 肩・肘の角度と力こぶの膨らみを重みで合成する
      let upper = 0, fore = 0, bulge = 0;
      const col = new THREE.Color(0, 0, 0);
      POSES.forEach((p, i) => {
        upper += w[i]! * p.upper;
        fore += w[i]! * p.fore;
        bulge += w[i]! * p.bulge;
        col.add(new THREE.Color(EXAMPLES[i]!.color).multiplyScalar(w[i]!));
      });
      main.pose(upper, fore, bulge);
      mainSleeve.color.copy(col).multiplyScalar(0.78);
      rings.forEach((ring, i) => {
        (ring.material as THREE.MeshBasicMaterial).opacity = 0.12 + w[i]! * 0.85;
        ring.scale.setScalar(0.85 + w[i]! * 0.45);
      });
    },
  };
}
