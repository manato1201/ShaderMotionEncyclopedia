// 球の衝突(Three.js)
// 完全弾性衝突では運動量と運動エネルギーが保存され、衝突後の速度は
//   v1' = ((m1−m2)·v1 + 2·m2·v2) / (m1+m2)
//   v2' = (2·m1·v1 + (m2−m1)·v2) / (m1+m2)
// で決まる。m1 = 2, m2 = 1, v1 = 1.2, v2 = −0.6 なら v1' = 0, v2' = 1.8(重い方が止まる)。
export type Collision = {
  m1: number;
  m2: number;
  v1: number;
  v2: number;
  /** 衝突する位置(球の中心。半径ぶんずらして置く) */
  contact: number;
  /** 衝突までの秒数 */
  hitTime: number;
};

export function afterVelocities(c: Collision): { v1: number; v2: number } {
  const m = c.m1 + c.m2;
  return {
    v1: ((c.m1 - c.m2) * c.v1 + 2 * c.m2 * c.v2) / m,
    v2: (2 * c.m1 * c.v1 + (c.m2 - c.m1) * c.v2) / m,
  };
}

/** 衝突を中心とした時刻 τ(負が衝突前)の二つの球の位置と速度 */
export function collisionAt(
  tau: number,
  c: Collision,
  collide = true,
): { x1: number; x2: number; v1: number; v2: number } {
  const after = afterVelocities(c);
  if (tau < 0 || !collide) {
    return {
      x1: c.contact - 0.2 + c.v1 * tau,
      x2: c.contact + 0.2 + c.v2 * tau,
      v1: c.v1,
      v2: c.v2,
    };
  }
  return {
    x1: c.contact - 0.2 + after.v1 * tau,
    x2: c.contact + 0.2 + after.v2 * tau,
    v1: after.v1,
    v2: after.v2,
  };
}

/** 5 秒のループ: 前半で衝突まで進み、後半は時間を反転して戻る(衝突は可逆) */
export function collisionLoop(
  t: number,
  c: Collision,
  collide = true,
): { x1: number; x2: number; v1: number; v2: number } {
  const x = ((t % 5) + 5) % 5;
  const tau = x < 2.5 ? x - c.hitTime : 5 - x - c.hitTime;
  const s = collisionAt(tau, c, collide);
  return x < 2.5 ? s : { ...s, v1: -s.v1, v2: -s.v2 };
}
