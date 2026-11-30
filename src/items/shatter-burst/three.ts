// 砕けて飛び散る(Three.js)
// 箱を前もって固定シードで小さな箱に分けておき(いちばん大きい破片を長い辺で切ることを繰り返す)、破裂の時刻から先は
// 破片ごとに初速を決めて放物線で飛ばす。回転は 1 本の軸(X か Z)まわりで、床に着く瞬間にちょうど 90° の倍数になる角速度にする。
// こうすると破片は必ず平らな面で着地し、着いた後は床を少し滑って止まる。位置も向きも t の閉じた式だけで決まる。
import * as THREE from "three";

/** mulberry32。同じ seed なら同じ列 */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Piece = {
  /** 割れる前の中心(箱の底の中心が原点)と半分の大きさ */
  center: THREE.Vector3;
  half: THREE.Vector3;
  /** 初速・回転の軸(0 = X、2 = Z)・着地までの 90° の回数 */
  velocity: THREE.Vector3;
  axis: 0 | 2;
  turns: number;
};

export type Shatter = {
  size: THREE.Vector3;
  count: number;
  seed: number;
  gravity: number;
  /** 破裂の中心(箱の底の中心からの位置)と、外へ飛ぶ速さの範囲・上向きの速さ */
  origin: THREE.Vector3;
  speed: [number, number];
  lift: number;
  /** 着地後に滑る速さの割合と止まる速さ */
  slide: number;
  friction: number;
};

/** 箱を count 個の小さな箱に分ける(いちばん大きい破片を、その長い辺に沿って 35〜65% の位置で切る) */
export function splitBox(s: Shatter): Piece[] {
  const r = rng(s.seed);
  type B = { min: THREE.Vector3; max: THREE.Vector3 };
  const boxes: B[] = [
    {
      min: new THREE.Vector3(-s.size.x / 2, 0, -s.size.z / 2),
      max: new THREE.Vector3(s.size.x / 2, s.size.y, s.size.z / 2),
    },
  ];
  const vol = (b: B) =>
    (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z);
  while (boxes.length < s.count) {
    boxes.sort((a, b) => vol(b) - vol(a));
    const b = boxes.shift()!;
    const d = b.max.clone().sub(b.min);
    const ax = d.x >= d.y && d.x >= d.z ? "x" : d.y >= d.z ? "y" : "z";
    const cut = b.min[ax] + d[ax] * (0.35 + 0.3 * r());
    const lo = { min: b.min.clone(), max: b.max.clone() },
      hi = { min: b.min.clone(), max: b.max.clone() };
    lo.max[ax] = cut;
    hi.min[ax] = cut;
    boxes.push(lo, hi);
  }
  return boxes.map((b) => {
    const center = b.min.clone().add(b.max).multiplyScalar(0.5);
    const half = b.max.clone().sub(b.min).multiplyScalar(0.5);
    const dir = center.clone().sub(s.origin).normalize();
    const velocity = dir.multiplyScalar(
      s.speed[0] + (s.speed[1] - s.speed[0]) * r(),
    );
    velocity.y += s.lift;
    return {
      center,
      half,
      velocity,
      axis: r() < 0.5 ? 0 : 2,
      turns: 1 + Math.floor(r() * 3),
    };
  });
}

/** 着地したときの縦の半分の大きさ(90° を奇数回回すと、軸と直交する 2 辺が入れ替わる) */
function landingHalfY(p: Piece): number {
  if (p.turns % 2 === 0) return p.half.y;
  return p.axis === 0 ? p.half.z : p.half.x;
}

/** 破裂からの経過時間 tau の位置と向き(tau ≤ 0 なら割れる前のまま) */
export function pieceState(
  s: Shatter,
  p: Piece,
  tau: number,
  pos: THREE.Vector3,
  quat: THREE.Quaternion,
): void {
  if (tau <= 0) {
    pos.copy(p.center);
    quat.identity();
    return;
  }
  const g = s.gravity,
    v = p.velocity,
    y0 = p.center.y,
    hy = landingHalfY(p);
  // 着地の時刻: y0 + vy·τ − g·τ²/2 = hy
  const land = (v.y + Math.sqrt(v.y * v.y + 2 * g * (y0 - hy))) / g;
  const w = (p.turns * Math.PI) / 2 / land;
  const tf = Math.min(tau, land);
  pos.set(
    p.center.x + v.x * tf,
    y0 + v.y * tf - 0.5 * g * tf * tf,
    p.center.z + v.z * tf,
  );
  if (tau > land) {
    // 着いた後は床を滑りながら止まる
    const k = s.friction,
      after = tau - land,
      d = (1 - Math.exp(-k * after)) / k;
    pos.x += v.x * s.slide * d;
    pos.z += v.z * s.slide * d;
    pos.y = hy;
  }
  const angle = w * tf * (p.axis === 0 ? 1 : -1);
  quat.setFromAxisAngle(
    p.axis === 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1),
    angle,
  );
}
