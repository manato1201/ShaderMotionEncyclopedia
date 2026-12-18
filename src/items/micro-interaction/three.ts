// マイクロインタラクション(Three.js)
// いいねボタンのタップ反応(跳ね・粒子・波紋・数の変化)を時刻 t の関数として決める。
// 1 ループ 4 秒: タップ 0.6s でいいね、2.2s で取り消し、頭に戻る。
import * as THREE from "three";
import { TAU, clamp, fract } from "../../kit/math";

export const MICRO_LOOP = 4;
export const TAP_TIMES = [0.6, 2.2] as const;
export const BASE_COUNT = 128;
export const BURST_COUNT = 18;

export type MicroState = {
  liked: boolean;
  count: number;
  /** ハートの拡大率 */
  scale: number;
  /** 直近のタップからの経過(秒)。タップ前は -1 */
  tapAge: number;
  /** 波紋の進み 0..1 */
  ripple: number;
};

/** ばねの跳ね: 一度縮んでから行き過ぎて収まる(解析解) */
export function popScale(age: number): number {
  if (age < 0) return 1;
  const dip = age < 0.09 ? 1 - 0.28 * (age / 0.09) : 0;
  if (age < 0.09) return dip;
  const t = age - 0.09;
  const w = TAU * 3.2;
  return 1 + 0.5 * Math.exp(-5.5 * t) * Math.sin(w * t - 0.6);
}

export function microState(t: number, on: boolean): MicroState {
  const lt = fract(t / MICRO_LOOP) * MICRO_LOOP;
  const liked = lt >= TAP_TIMES[0] && lt < TAP_TIMES[1];
  let tapAge = -1;
  for (const tap of TAP_TIMES) if (lt >= tap) tapAge = lt - tap;
  return {
    liked,
    count: BASE_COUNT + (liked ? 1 : 0),
    scale: on ? popScale(tapAge) : 1,
    tapAge,
    ripple: on && tapAge >= 0 ? clamp(tapAge / 0.6) : 1,
  };
}

/** 粒子 i の位置(ハート中心からの相対)。弾け終わったら null */
export function burstPos(i: number, t: number, on: boolean): THREE.Vector3 | null {
  if (!on) return null;
  const st = microState(t, on);
  if (st.tapAge < 0 || st.tapAge > 0.7) return null;
  const ang = (i / BURST_COUNT) * TAU + (i % 2) * 0.17;
  const speed = 0.85 + (i % 3) * 0.22;
  const d = speed * st.tapAge * (1 - st.tapAge * 0.55);
  return new THREE.Vector3(
    Math.cos(ang) * d,
    Math.sin(ang) * d - 0.35 * st.tapAge * st.tapAge,
    0.06,
  );
}

/** ハート型の板(押し出し)を作る */
export function createHeart(size = 0.34): THREE.Mesh {
  const s = new THREE.Shape();
  const k = size;
  s.moveTo(0, -0.85 * k);
  s.bezierCurveTo(-1.25 * k, -0.05 * k, -0.95 * k, 0.95 * k, -0.45 * k, 0.95 * k);
  s.bezierCurveTo(-0.15 * k, 0.95 * k, 0, 0.72 * k, 0, 0.55 * k);
  s.bezierCurveTo(0, 0.72 * k, 0.15 * k, 0.95 * k, 0.45 * k, 0.95 * k);
  s.bezierCurveTo(0.95 * k, 0.95 * k, 1.25 * k, -0.05 * k, 0, -0.85 * k);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.09, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3,
    curveSegments: 36,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.35 }));
  mesh.castShadow = true;
  return mesh;
}
