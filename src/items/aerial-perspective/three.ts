// 空気遠近(Three.js)
// 遠い物ほど、物の色が空(霧)の色へ寄っていく。混ぜる割合は距離 d の関数で、
// Three.js の FogExp2 は f = 1 − exp(−(density · d)²) を使う(色 = mix(物の色, 霧の色, f))。
// 霧の色を空(背景)と同じにすると、遠い物は彩度も明暗の差も失って空に溶ける。
import * as THREE from "three";

export type Aerial = {
  /** 空と霧の色 */
  haze: THREE.ColorRepresentation;
  /** 濃さ(1 / 距離) */
  density: number;
};

/** 距離 d で霧の色が混ざる割合(FogExp2 と同じ式) */
export function hazeFactor(d: number, density: number): number {
  return 1 - Math.exp(-(density * d) * (density * d));
}

/**
 * 空気遠近を掛ける / 外す。外すときは、最初に呼んだときの霧と背景に戻す。
 * 戻り値の set(on) を毎フレーム呼んでよい(霧の物は作り直さない)。
 */
export function createAerial(scene: THREE.Scene, a: Aerial) {
  const original = { fog: scene.fog, background: scene.background };
  const fog = new THREE.FogExp2(a.haze, a.density);
  const sky = new THREE.Color(a.haze);
  return {
    fog,
    set(on: boolean) {
      scene.fog = on ? fog : null;
      scene.background = on ? sky : original.background;
    },
    restore() {
      scene.fog = original.fog;
      scene.background = original.background;
    },
  };
}
