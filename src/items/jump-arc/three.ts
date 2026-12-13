// ジャンプの放物線(Three.js)
// 滞空中の進み具合 u(0..1)に対して、高さを放物線 h = H·4u(1-u) で決める。
// 縦速度はその微分 dh/dt = H·4(1-2u)/滞空時間 で、跳び上がりと着地で最大、頂点(u=0.5)で 0 になる。
// 比較用の等速版は三角形 h = H·(1-|2u-1|) で、縦速度の大きさがずっと一定のまま頂点で反転する。
import * as THREE from "three";

/** デモと数値をそろえる定数(ループ・滞空の開始と長さ・高さ) */
export const JUMP = {
  loop: 4,
  airStart: 0.8,
  airTime: 2.0,
  height: 1.8,
} as const;

export type JumpState = {
  /** 滞空中の進み具合 0..1(休止中は 0) */
  u: number;
  /** 休止位置からの高さ */
  height: number;
  /** 縦速度(単位/秒。上向きが正) */
  velocity: number;
  /** 空中にいるか */
  airborne: boolean;
};

/** 進み具合 u の高さ。on=放物線、off=等速(三角形)。どちらも u=0.5 で高さ height に届く */
export function jumpHeight(u: number, on: boolean, height: number = JUMP.height): number {
  const x = Math.min(1, Math.max(0, u));
  return on ? height * 4 * x * (1 - x) : height * (1 - Math.abs(2 * x - 1));
}

/** 進み具合 u の縦速度(単位/秒)。放物線は頂点で 0、等速版は頂点の前後で符号だけが反転する */
export function jumpVelocity(u: number, on: boolean, height: number = JUMP.height): number {
  const x = Math.min(1, Math.max(0, u));
  if (on) return (height * 4 * (1 - 2 * x)) / JUMP.airTime;
  return (x < 0.5 ? 1 : -1) * (height / (JUMP.airTime / 2));
}

/** 時刻 t(秒)の状態。ループの頭と尻はどちらも休止位置で一致する */
export function jumpState(t: number, on: boolean): JumpState {
  const x = ((t % JUMP.loop) + JUMP.loop) % JUMP.loop;
  const u = (x - JUMP.airStart) / JUMP.airTime;
  if (u < 0 || u > 1) return { u: 0, height: 0, velocity: 0, airborne: false };
  return {
    u,
    height: jumpHeight(u, on),
    velocity: jumpVelocity(u, on),
    airborne: true,
  };
}

/** 物を休止位置 baseY から高さぶん持ち上げる */
export function applyJump(
  object: THREE.Object3D,
  baseY: number,
  t: number,
  on: boolean,
): JumpState {
  const s = jumpState(t, on);
  object.position.y = baseY + s.height;
  return s;
}

/** 等しい時間間隔で取った高さの見本(count 点)。放物線では頂点付近に点が集まる */
export function jumpSamples(on: boolean, count = 13): number[] {
  return Array.from({ length: count }, (_, i) => jumpHeight(i / (count - 1), on));
}
