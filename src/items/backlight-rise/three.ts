// 逆光の上昇(Three.js)
// 光の高さを三角波で往復させると、影の長さが伸び縮みして時刻の移りが伝わる。
// 影の長さは光の高さに反比例するので、低い所ほど変化が大きく見える。
import * as THREE from "three";

export type Backlight = {
  loop: number; // 上がって下がる秒数
  lowY: number; // 一番低い高さ
  highY: number; // 一番高い高さ
  back: number; // 被写体の後ろへの距離
};

/** 時刻 t の光の高さ。rise = 0 なら中央に固定 */
export function backlightHeight(p: Backlight, t: number, rise = 1): number {
  if (!rise) return (p.lowY + p.highY) / 2;
  const u = t / p.loop;
  const tri = 1 - Math.abs(1 - 2 * (u - Math.floor(u)));
  return p.lowY + (p.highY - p.lowY) * tri;
}

/** 逆光の平行光源。update(t, rise) で高さを決め、高さを返す */
export function createBacklight(
  p: Backlight,
): { light: THREE.DirectionalLight; update(t: number, rise?: number): number } {
  const light = new THREE.DirectionalLight("#ffb56b", 4.5);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.camera.left = light.shadow.camera.bottom = -7;
  light.shadow.camera.right = light.shadow.camera.top = 7;
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.02;
  return {
    light,
    update(t: number, rise = 1) {
      const h = backlightHeight(p, t, rise);
      light.position.set(0, h, -p.back);
      light.target.position.set(0, 0.6, 1.5);
      light.target.updateMatrixWorld();
      return h;
    },
  };
}
