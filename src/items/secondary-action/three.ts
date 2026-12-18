// セカンダリアクション(Three.js)
// 主動作(ジャンプと腕上げ)に付随して、ポニーテールとマフラーが遅れて揺れる。
// 付随部分の角度は主動作より位相を遅らせ、根元から先へ行くほど遅れと振幅を大きくする。
// 比較用の off は、髪とマフラーが体に固く付いて一緒に動く状態。
import * as THREE from "three";
import { TAU } from "../../kit/math";

export const LOOP = 4;
/** ポニーテールとマフラーの節の数 */
export const SEGMENTS = 5;

export type SecondaryState = {
  /** ジャンプの高さ */
  jump: number;
  /** 腕の上げ具合 0..1 */
  armRaise: number;
  /** 頭の位置 */
  head: THREE.Vector3;
  /** ポニーテールの節の位置(根元から先へ) */
  hair: THREE.Vector3[];
  /** マフラーの節の位置(根元から先へ) */
  scarf: THREE.Vector3[];
  /** 先端の遅れ角(ラジアン) */
  lagAngle: number;
};

/** 時刻 t の状態。on = 遅れて揺れる / off = 固く付いて動く */
export function secondaryState(t: number, on: boolean): SecondaryState {
  const phase = (((t % LOOP) + LOOP) % LOOP) / LOOP * TAU;
  const a = phase * 2;   // ジャンプ 2 回/ループ
  const jump = 0.42 * (0.5 - 0.5 * Math.cos(a));
  const armRaise = 0.5 - 0.5 * Math.cos(a);
  const head = new THREE.Vector3(0, 1.62 + jump, 0);
  const lag = on ? 1 : 0;
  // 髪: 後ろ(-x)へ垂れ、主動作より遅れて上下に振れる
  const hair: THREE.Vector3[] = [];
  let p = head.clone().add(new THREE.Vector3(-0.10, 0.10, 0));
  for (let i = 0; i < SEGMENTS; i++) {
    const swing = Math.sin(a - 0.55 * (i + 1) * lag) * (0.16 + 0.10 * i) * lag;
    const ang = -0.55 + swing - jump * 0.35 * lag;
    const len = 0.13;
    p = p.clone().add(new THREE.Vector3(-Math.cos(ang) * len, Math.sin(ang) * len - len * 0.55, 0));
    hair.push(p.clone());
  }
  // マフラー: 首から後ろへ流れ、髪より大きく遅れる
  const scarf: THREE.Vector3[] = [];
  p = new THREE.Vector3(-0.06, 1.46 + jump, 0.10);
  for (let i = 0; i < SEGMENTS; i++) {
    const swing = Math.sin(a - 0.75 * (i + 1) * lag + 0.6) * (0.22 + 0.13 * i) * lag;
    const len = 0.15;
    p = p.clone().add(new THREE.Vector3(-Math.cos(swing) * len, Math.sin(swing) * len - len * 0.30, 0.012));
    scarf.push(p.clone());
  }
  const lagAngle = on ? Math.sin(a - 0.55 * SEGMENTS) * 0.56 : 0;
  return { jump, armRaise, head, hair, scarf, lagAngle };
}
