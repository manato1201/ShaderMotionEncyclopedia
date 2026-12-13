// 輪に並べて回す(Three.js)
// 12 個を 30° ずつずらして半径 2.0 の輪に置き、輪ごと 6 秒で 1 周させる。
// i 番目の角度は θi = i × 30° + 360° × (t / 6)。位置は (2.0·sinθi, 0, 2.0·cosθi)、
// 向き(ヨー)も θi にして外を向かせる。t が 6 秒進むと全員が元の場所に戻る。
// 比較用の一列では、位置は横に 0.42 間隔で固定し、同じ角度だけ各自の軸で回す。
import * as THREE from "three";

export type RingLayout = {
  /** 個数 */
  count: number;
  /** 輪の半径 */
  radius: number;
  /** 1 周にかかる秒数 */
  loop: number;
  /** 一列に並べたときの間隔 */
  lineSpacing: number;
};

export const RING: RingLayout = {
  count: 12,
  radius: 2.0,
  loop: 6,
  lineSpacing: 0.42,
};

export type Pose = {
  x: number;
  z: number;
  /** ヨー(ラジアン)。輪では外向き、一列ではその場回転 */
  yaw: number;
};

/** 回転角(ラジアン)。loop 秒で 2π 進み、負の t でも 0..2π に収まる */
export function spinAngle(t: number, loop: number = RING.loop): number {
  const u = ((t % loop) + loop) % loop;
  return (u / loop) * Math.PI * 2;
}

/** i 番目の輪の上の位置と向き。隣との角度の差はいつも 2π / count */
export function ringPose(
  i: number,
  t: number,
  layout: RingLayout = RING,
): Pose {
  const angle = (i / layout.count) * Math.PI * 2 + spinAngle(t, layout.loop);
  return {
    x: layout.radius * Math.sin(angle),
    z: layout.radius * Math.cos(angle),
    yaw: angle,
  };
}

/** 比較用: 一列の位置(中心対称)。向きだけ輪と同じ角度でその場で回る */
export function linePose(
  i: number,
  t: number,
  layout: RingLayout = RING,
): Pose {
  return {
    x: (i - (layout.count - 1) / 2) * layout.lineSpacing,
    z: 0,
    yaw: spinAngle(t, layout.loop),
  };
}

/** 物の列を、on なら輪に、off なら一列に置く。高さ(y)は変えない */
export function applyRingRotate(
  objects: THREE.Object3D[],
  t: number,
  on: boolean,
  layout: RingLayout = RING,
): void {
  objects.forEach((obj, i) => {
    const pose = on ? ringPose(i, t, layout) : linePose(i, t, layout);
    obj.position.x = pose.x;
    obj.position.z = pose.z;
    obj.rotation.y = pose.yaw;
  });
}
