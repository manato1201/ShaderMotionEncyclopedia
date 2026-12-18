// パリィとガード(Three.js)
// 敵の斬撃を盾で弾く。接触はループの ph 0.50。on(パリィ)では火花が散って敵がのけぞり、
// off(ガード)では守る側が押し込まれてよろける。予備動作は長く、斬撃は速くする。
import { clamp, smoothstep } from "../../kit/math";

/** ループ秒数 */
export const PARRY_GUARD_LOOP = 4;
/** 接触の位置(ループ内の割合) */
export const PARRY_CONTACT_PH = 0.5;

export type ParryState = {
  /** 剣の角度(ラジアン。振りかぶりで大きく、斬り下ろしで小さく) */
  swordAngle: number;
  /** 敵の前後の位置(正で後退) */
  attackerBack: number;
  /** 敵ののけぞり(ラジアン) */
  attackerLean: number;
  /** 守る側の後退(ガードのときだけ) */
  defenderBack: number;
  /** 守る側のよろけ(ラジアン) */
  defenderLean: number;
  /** 盾の構え 0..1 */
  guardRaise: number;
  /** 火花の強さ 0..1(接触の瞬間に最大) */
  spark: number;
  /** 接触までの残り秒(接触後は負) */
  toContact: number;
};

export function parryState(
  t: number,
  on: boolean,
  sparkAmt = 1,
  recoilAmt = 1,
): ParryState {
  const ph = ((t % PARRY_GUARD_LOOP) + PARRY_GUARD_LOOP) % PARRY_GUARD_LOOP / PARRY_GUARD_LOOP;
  const windup = smoothstep(0.05, 0.35, ph) * (1 - smoothstep(0.35, 0.5, ph));
  const swing = smoothstep(0.35, 0.5, ph) - smoothstep(0.62, 0.92, ph) * 0.85;
  const recoil =
    smoothstep(0.5, 0.62, ph) * (1 - smoothstep(0.78, 0.98, ph)) * recoilAmt;
  const contact = Math.exp(-Math.abs(ph - PARRY_CONTACT_PH) * 26);
  return {
    swordAngle: 2.35 + (0.55 - 2.35) * swing + windup * 0.35 + (on ? recoil * 0.9 : 0),
    attackerBack: on ? recoil * 0.55 : -smoothstep(0.5, 0.7, ph) * (1 - smoothstep(0.8, 0.98, ph)) * 0.18,
    attackerLean: on ? recoil * 0.5 : -windup * 0.12,
    defenderBack: on ? 0 : recoil * 0.42,
    defenderLean: on ? -contact * 0.06 : -recoil * 0.38,
    guardRaise: clamp(smoothstep(0.18, 0.42, ph) - smoothstep(0.8, 0.98, ph) * 0.7, 0, 1),
    spark: on ? contact * sparkAmt : 0,
    toContact: (PARRY_CONTACT_PH - ph) * PARRY_GUARD_LOOP,
  };
}
