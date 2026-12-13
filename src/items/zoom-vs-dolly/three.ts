// ズームとドリーの違い(Three.js)
// 被写体の見かけの倍率 m を共通の物差しにして、2 つの寄り方を比べる。
//   ズーム: 距離は固定のまま tan(画角 / 2) を m で割る → どの奥行きの物も同じ m 倍になる
//   ドリー: 画角は固定のまま距離を m で割る → 手前の物は m より速く、奥の物は m より遅く大きくなる
// どちらも被写体(z = subject.z)だけはちょうど m 倍になるので、違いは前後の比だけに現れる。
import * as THREE from "three";

export type ZoomVsDolly = {
  /** 被写体(カメラが見る点) */
  subject: THREE.Vector3;
  /** 被写体からカメラへ向かう向き(長さ 1) */
  direction: THREE.Vector3;
  /** 始まりの画角(縦・度)。ドリーではずっとこの画角 */
  fovDeg: number;
  /** 始まりに被写体の位置で画面の縦に収める高さ */
  frameHeight: number;
  /** 終わりに被写体が何倍大きく見えるか */
  magnification: number;
};

/** 始まりの距離。被写体の位置で frameHeight がちょうど収まる距離 */
export function startDistance(cfg: ZoomVsDolly): number {
  return cfg.frameHeight / (2 * Math.tan(THREE.MathUtils.degToRad(cfg.fovDeg) / 2));
}

/** 進み具合 u(0..1)の倍率。指数で進めると大きくなる速さが一定に感じられる */
export function magnificationAt(cfg: ZoomVsDolly, u: number): number {
  return Math.pow(cfg.magnification, u);
}

/** 進み具合 u のカメラの状態。on = ドリー、off = ズーム */
export function cameraState(
  cfg: ZoomVsDolly,
  u: number,
  on: boolean,
): { fov: number; distance: number; magnification: number } {
  const m = magnificationAt(cfg, u);
  const d0 = startDistance(cfg);
  if (on) return { fov: cfg.fovDeg, distance: d0 / m, magnification: m };
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(cfg.fovDeg) / 2) / m;
  return {
    fov: THREE.MathUtils.radToDeg(2 * Math.atan(tanHalf)),
    distance: d0,
    magnification: m,
  };
}

/** ズーム: 距離は固定のまま画角だけを狭める */
export function applyZoom(
  camera: THREE.PerspectiveCamera,
  cfg: ZoomVsDolly,
  u: number,
): void {
  apply(camera, cfg, u, false);
}

/** ドリー: 画角は固定のままカメラ自体が近づく */
export function applyDolly(
  camera: THREE.PerspectiveCamera,
  cfg: ZoomVsDolly,
  u: number,
): void {
  apply(camera, cfg, u, true);
}

function apply(
  camera: THREE.PerspectiveCamera,
  cfg: ZoomVsDolly,
  u: number,
  on: boolean,
): void {
  const s = cameraState(cfg, u, on);
  camera.fov = s.fov;
  camera.position.copy(cfg.subject).addScaledVector(cfg.direction, s.distance);
  camera.lookAt(cfg.subject);
  camera.updateProjectionMatrix();
}

/** 奥行き z の物が始まりの何倍大きく見えるか(z 方向の距離で近似。カメラの傾きが小さいので誤差は 0.01 未満)。
    ズームではどの z でも m 倍、ドリーでは手前(z が大きい)ほど m より大きく、奥ほど m より小さい */
export function apparentRatio(
  cfg: ZoomVsDolly,
  z: number,
  u: number,
  on: boolean,
): number {
  const s = cameraState(cfg, u, on);
  const camZ0 = cfg.subject.z + cfg.direction.z * startDistance(cfg);
  const camZ = cfg.subject.z + cfg.direction.z * s.distance;
  const tan0 = Math.tan(THREE.MathUtils.degToRad(cfg.fovDeg) / 2);
  const tan = Math.tan(THREE.MathUtils.degToRad(s.fov) / 2);
  return ((camZ0 - z) / (camZ - z)) * (tan0 / tan);
}

/** 6 秒のループ: 0.6s 止まる → 2.4s かけて寄る → 0.6s 止まる → 2.4s かけて戻る */
export function zoomVsDollyProgress(t: number): number {
  const s = (a: number, b: number, x: number) => {
    const v = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return v * v * (3 - 2 * v);
  };
  const x = ((t % 6) + 6) % 6;
  return x < 3.6 ? s(0.6, 3.0, x) : 1 - s(3.6, 6.0, x);
}
