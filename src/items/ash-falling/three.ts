// 降る灰(Three.js)
// 灰 220 枚の落下・横揺れ・回転を時刻 t の関数として決める。
// 落下回数は灰ごとに整数(1 ループで 1 回か 2 回)なので、頭と尻で位置が一致する。
import * as THREE from "three";
import { TAU, fract, hash1 } from "../../kit/math";

export const ASH_LOOP = 8;
export const ASH_COUNT = 220;
export const ASH_HEIGHT = 3.4;

export type AshFlake = {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  size: number;
  fallSpeed: number;
};

/** 灰 i の種(初期位置・落下回数・大きさ) */
export function ashSeed(i: number) {
  return {
    x: -3.2 + hash1(i, 101) * 6.4,
    z: -2.4 + hash1(i, 103) * 3.6,
    phase: hash1(i, 107),
    falls: hash1(i, 109) > 0.5 ? 2 : 1,            // 1 ループの落下回数(整数)
    size: 0.014 + hash1(i, 113) * 0.03,
    swayPhase: hash1(i, 127) * TAU,
  };
}

export function ashFlake(i: number, t: number): AshFlake {
  const s = ashSeed(i);
  const ph = fract(t / ASH_LOOP);
  const fall = fract(s.phase + ph * s.falls);
  const a = ph * TAU;
  const pos = new THREE.Vector3(
    s.x + Math.sin(a * 2 + s.swayPhase) * 0.18 + fall * 0.35, // 風で少し流される
    ASH_HEIGHT * (1 - fall) + 0.03,
    s.z + Math.cos(a * 3 + s.swayPhase) * 0.1,
  );
  const rot = new THREE.Euler(
    a * s.falls * 2 + s.swayPhase,
    a * 3 + s.swayPhase * 2,
    Math.sin(a * 2 + s.swayPhase) * 0.8,
  );
  return { pos, rot, size: s.size, fallSpeed: (ASH_HEIGHT * s.falls) / ASH_LOOP };
}

/** 平均落下速度(m/s)。HUD の実値用 */
export function ashMeanFallSpeed(): number {
  let sum = 0;
  for (let i = 0; i < ASH_COUNT; i++) sum += ashFlake(i, 0).fallSpeed;
  return sum / ASH_COUNT;
}
