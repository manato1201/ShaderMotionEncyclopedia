// デブリ飛散(Three.js)
// 壁の破片が放射状に飛び、重力で落ちて跳ね、転がって止まる。
// on は吹き飛ぶ飛散、off はその場で崩れ落ちるだけ。最後は巻き戻して壁に戻る。
import { hash1 } from "../../kit/math";

/** ループ秒数 */
export const DEBRIS_SCATTER_LOOP = 6;
/** 破片の数 */
export const DEBRIS_COUNT = 42;

export type DebrisState = {
  x: number; y: number; z: number;
  /** 回転(ラジアン) */
  rx: number; ry: number; rz: number;
  /** 速さ(m/s) */
  speed: number;
  /** 空中にいるか */
  airborne: boolean;
  /** 破片の大きさ */
  size: number;
};

/** 破片 i の初期位置(壁の格子) */
export function debrisStart(i: number): { x: number; y: number; z: number; size: number } {
  const col = i % 7;
  const row = Math.floor(i / 7);
  return {
    x: -1.05 + col * 0.35 + (hash1(i, 101) - 0.5) * 0.05,
    y: 0.28 + row * 0.34,
    z: (hash1(i, 202) - 0.5) * 0.18,
    size: 0.20 + hash1(i, 303) * 0.16,
  };
}

export function debrisState(
  i: number,
  t: number,
  on: boolean,
  blastPower = 1,
  gravityScale = 1,
): DebrisState {
  const ph = ((t % DEBRIS_SCATTER_LOOP) + DEBRIS_SCATTER_LOOP) % DEBRIS_SCATTER_LOOP / DEBRIS_SCATTER_LOOP;
  let age = Math.min(1, Math.max(0, (ph - 0.10) / 0.62));
  // 最後は巻き戻して壁に戻す(ループの継ぎ目をなくす)
  const rewind = Math.min(1, Math.max(0, (ph - 0.88) / 0.12));
  age *= 1 - rewind * rewind * (3 - 2 * rewind);
  const start = debrisStart(i);
  const time = age * 2.6;
  const h1 = hash1(i, 404);
  const h2 = hash1(i, 505);
  const h3 = hash1(i, 606);
  const dirX = start.x - 0;
  const dirY = start.y - 1.05;
  const len = Math.max(Math.hypot(dirX, dirY), 0.2);
  const power = on ? blastPower * (1.1 + h1 * 2.3) : 0;
  const vx = (dirX / len) * power + (h2 - 0.5) * 0.5 * (on ? 1 : 0);
  const vy = (dirY / len) * power * 0.75 + (on ? 1.1 + h3 * 1.5 : 0);
  const vz = on ? (h3 - 0.5) * 2.4 : 0;
  const g = 6.5 * gravityScale;
  let x = start.x + vx * time;
  let z = start.z + vz * time;
  let y = start.y + vy * time - 0.5 * g * time * time;
  const vyNow = vy - g * time;
  const floorY = start.size * 0.5;
  // 跳ね返り: 床に当たるたびに反発係数 0.42 で減衰する(近似)
  let airborne = y > floorY + 0.01;
  if (y <= floorY) {
    const impact = Math.abs(vyNow);
    const bounce = Math.min(impact * 0.42, 1.6) * Math.exp(-time * 0.8);
    y = floorY + bounce * 0.22 * Math.abs(Math.sin(time * 5 + h1 * 6));
    airborne = bounce > 0.35;
    // 転がり: 床に着いたら横の動きを減衰させる
    const settle = Math.exp(-Math.max(0, time - 0.9) * 1.6);
    x = start.x + vx * (0.9 + (1 - settle) * 0.55);
    z = start.z + vz * (0.9 + (1 - settle) * 0.55);
  }
  const spin = on ? (0.6 + h2 * 1.8) : 0.25;
  return {
    x, y, z,
    rx: spin * time * (h1 - 0.3) * 2.2,
    ry: spin * time * (h2 - 0.5) * 2.6,
    rz: spin * time * (h3 - 0.4) * 2.0,
    speed: Math.hypot(vx, vyNow, vz),
    airborne,
    size: start.size,
  };
}
