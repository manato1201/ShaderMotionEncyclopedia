// リムライトの周回(Three.js)
// 光を被写体の真後ろを中心に振ると、輪郭の明るい線が左右へ移る。
// 正面は弱い環境光だけにして、輪郭との明暗差を大きくする。
import * as THREE from "three";

export type RimOrbit = {
  loop: number; // 往復の秒数
  swing: number; // 真後ろからの振れ幅(ラジアン)
  radius: number; // 被写体から光までの水平距離
  height: number; // 光の高さ
};

/** 時刻 t の光の方位(ラジアン、π が真後ろ)。orbit = 0 なら真後ろ固定 */
export function rimAzimuth(p: RimOrbit, t: number, orbit = 1): number {
  return Math.PI + p.swing * orbit * Math.cos((2 * Math.PI * t) / p.loop);
}

/** 輪郭を照らす点光源。center は被写体の位置。update(t, orbit) で位置を決める */
export function createRimLight(
  p: RimOrbit,
  center: THREE.Vector3,
  intensity: number,
): { light: THREE.PointLight; update(t: number, orbit?: number): void } {
  const light = new THREE.PointLight("#9fd4ff", intensity, 0, 1.3);
  return {
    light,
    update(t: number, orbit = 1) {
      const az = rimAzimuth(p, t, orbit);
      light.position.set(center.x + p.radius * Math.sin(az), p.height, center.z + p.radius * Math.cos(az));
    },
  };
}
