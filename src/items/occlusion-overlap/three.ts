// 重なりで奥行きを伝える(Three.js)
// 奥行きの違う 5 つの箱を視線の方向に寄せ、手前の箱が奥の箱を隠す配置にする。
// off は横に離して並べるだけ(重なりなし)、on は横ずれを小さくして重ねる。
// カメラは横にわずかに揺れるので、隠れた部分がのぞいたり引っ込んだりする。
import * as THREE from "three";

/** 配置の決めごと(デモ・シェーダー・Houdini で同じ数を使う) */
export const OCCLUSION = {
  /** 箱の数(手前から奥へ) */
  count: 5,
  /** 箱の幅と奥行き */
  width: 0.9,
  /** 奥行きの間隔(z は 1.6 → -1.6) */
  depthStep: 0.8,
  /** off の横間隔(重ならない) */
  spreadStep: 1.2,
  /** on の横ずれ(幅より小さいので手前が奥を隠す) */
  overlapStep: 0.18,
  /** 手前の箱の高さ。奥へ行くほど heightStep ずつ高くなる(1.2 → 2.4) */
  heightFrom: 1.2,
  heightStep: 0.3,
  /** カメラの横揺れの振れ幅とループ秒数 */
  swayAmplitude: 0.55,
  loop: 6,
  /** カメラの位置と画角 */
  cameraY: 1.7,
  cameraZ: 7.2,
  fov: 42,
} as const;

/** 箱 1 つの配置(原点は床の上) */
export type OcclusionBox = {
  x: number;
  z: number;
  height: number;
};

/**
 * 手前から奥へ 5 つの箱の配置を返す。
 * 奥行きと高さは off / on で同じで、横位置だけが変わる。
 * off: 横間隔 1.2 で離して並べる。on: 横ずれ 0.18 ずつで視線方向に寄せ、手前が奥を隠す。
 */
export function occlusionLayout(on: boolean): OcclusionBox[] {
  const step = on ? OCCLUSION.overlapStep : OCCLUSION.spreadStep;
  return Array.from({ length: OCCLUSION.count }, (_, i) => {
    const c = i - (OCCLUSION.count - 1) / 2; // -2 .. 2(0 が手前、4 が奥)
    return {
      x: c * step,
      z: -c * OCCLUSION.depthStep,
      height: OCCLUSION.heightFrom + i * OCCLUSION.heightStep,
    };
  });
}

/** 配置を物に当てる(横と奥行きだけ。物は床の上に原点がある形) */
export function applyOcclusion(objects: THREE.Object3D[], on: boolean): void {
  const layout = occlusionLayout(on);
  objects.forEach((object, i) => {
    const box = layout[i];
    if (box) object.position.set(box.x, 0, box.z);
  });
}

/** カメラの横位置。sin で 6 秒周期に揺れ、ループの頭と尻で一致する */
export function swayX(t: number): number {
  const phase = (((t % OCCLUSION.loop) + OCCLUSION.loop) % OCCLUSION.loop) / OCCLUSION.loop;
  return OCCLUSION.swayAmplitude * Math.sin(phase * Math.PI * 2);
}

/** 揺れるカメラを置く。見る点は target */
export function applySwayCamera(
  camera: THREE.PerspectiveCamera,
  t: number,
  target: THREE.Vector3,
): void {
  camera.fov = OCCLUSION.fov;
  camera.position.set(swayX(t), OCCLUSION.cameraY, OCCLUSION.cameraZ);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
}
