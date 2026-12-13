// 窓明かりの移動(Three.js)
// 太陽の方位を cos の往復で振り、平行光源を窓の外側に置く。
// 窓枠を実際に置いて影を落とせば、桟の影まで自動で付いてくる。
import * as THREE from "three";

export type WindowSun = {
  loop: number; // 往復の秒数
  ampDeg: number; // 方位の振幅(度)
  elevationDeg: number; // 太陽の仰角(度)
  distance: number; // 窓から光源までの距離
};

/** 時刻 t の太陽の方位(ラジアン)。move = 0 なら固定 */
export function sunAzimuth(p: WindowSun, t: number, move = 1): number {
  return THREE.MathUtils.degToRad(p.ampDeg) * move * Math.cos((2 * Math.PI * t) / p.loop);
}

/** 窓の外側に置く太陽(平行光源)。windowPos は窓の中心。update(t, move) で向きを決める */
export function createWindowSun(
  p: WindowSun,
  windowPos: THREE.Vector3,
): { light: THREE.DirectionalLight; update(t: number, move?: number): void } {
  const light = new THREE.DirectionalLight("#ffe8c4", 4.2);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.camera.left = light.shadow.camera.bottom = -6;
  light.shadow.camera.right = light.shadow.camera.top = 6;
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.02;
  return {
    light,
    update(t: number, move = 1) {
      const az = sunAzimuth(p, t, move);
      const el = THREE.MathUtils.degToRad(p.elevationDeg);
      // 窓は -X 側の壁。太陽はその外側で、方位の分だけ Z へ振れる
      light.position.set(
        windowPos.x - p.distance * Math.cos(el) * Math.cos(az),
        windowPos.y + p.distance * Math.sin(el),
        windowPos.z + p.distance * Math.cos(el) * Math.sin(az),
      );
      light.target.position.set(0.6, 0, windowPos.z);
      light.target.updateMatrixWorld();
    },
  };
}
