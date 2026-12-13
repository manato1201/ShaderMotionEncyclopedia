// 色が巡る照明(Three.js)
// 光の色相を HSL で一周させると、明るさを保ったまま色だけが移る。
// 白い物ほど光の色を受け取るので、舞台の小道具は白でそろえる。
import * as THREE from "three";

export type ColorCycle = {
  loop: number; // 色相が一周する秒数
  saturation: number; // 彩度(0〜1)
  lightness: number; // 明度(0〜1)
};

/** 時刻 t の色相(度)。cycle = 0 なら白(彩度 0) */
export function hueDeg(p: ColorCycle, t: number, cycle = 1): number {
  return cycle ? (360 * ((t / p.loop) % 1)) : 0;
}

/** 色の巡る点光源。update(t, cycle) で色を決める */
export function createColorLight(
  p: ColorCycle,
  intensity: number,
): { light: THREE.PointLight; update(t: number, cycle?: number): void } {
  const light = new THREE.PointLight("#ffffff", intensity, 0, 1.4);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0005;
  return {
    light,
    update(t: number, cycle = 1) {
      if (cycle) light.color.setHSL((t / p.loop) % 1, p.saturation, p.lightness);
      else light.color.set("#ffffff");
    },
  };
}
