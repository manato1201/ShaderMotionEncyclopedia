// 灯台の回る光(Three.js)
// 灯室から伸びる光の束を、一定の速さで水平に回す。角度 θ は時刻 t だけで決まる。
// 束の向きは (cosθ, 0, sinθ)。θ=0 で +X 方向を向き、8 秒で 1 回転して頭に戻る。
// 目印(+X 方向に置いた物)が光る強さは pow(max(cosθ, 0), 18) で、
// 束が正面を向いた一瞬だけ 1 になり、反対側では 0 になる。
import * as THREE from "three";

/** ループの長さ(秒)。この間に光の束が 1 回転する */
export const BEAM_LOOP = 8;
/** 比較の off(固定の光)で束が向く角度(ラジアン。約 -40°) */
export const BEAM_FIXED_ANGLE = -0.7;

/** 時刻 t の束の角度(ラジアン)。on では 2πt/8、off では固定の -0.7 */
export function beamAngle(t: number, on = true): number {
  if (!on) return BEAM_FIXED_ANGLE;
  const x = ((t % BEAM_LOOP) + BEAM_LOOP) % BEAM_LOOP;
  return (2 * Math.PI * x) / BEAM_LOOP;
}

/**
 * 角度 angle の束が、+X 方向の目印を照らす強さ(0..1)。
 * cos の 18 乗なので、正面から少しずれるだけで急に暗くなる。
 */
export function passIntensity(angle: number): number {
  return Math.pow(Math.max(Math.cos(angle), 0), 18);
}

/** 束の向き(長さ 1)を out に書いて返す。angle=0 で +X、π/2 で +Z */
export function beamDirection(angle: number, out: THREE.Vector3): THREE.Vector3 {
  return out.set(Math.cos(angle), 0, Math.sin(angle));
}
