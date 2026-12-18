// ストレート・アヘッド(Three.js)
// 最初から順に 1 コマずつ描く作り方。生き物が跳ねて行って戻り、
// on では 12 コマ/秒で描き進めた潰れ・伸び・揺らぎが付き、
// off(ポーズ・トゥ・ポーズ)では決めたポーズの間を均一に埋める。
import { hash1 } from "../../kit/math";

/** ループ秒数 */
export const STRAIGHT_AHEAD_LOOP = 6;
/** 描画のコマ数(1 秒あたり) */
export const STRAIGHT_AHEAD_FPS = 12;

export type CreatureState = {
  x: number;
  y: number;
  /** 潰れ(1 が通常、0.72 で潰れ、1.25 で伸び) */
  squash: number;
  /** 傾き(ラジアン) */
  tilt: number;
  /** 耳の遅れ(ラジアン) */
  earLag: number;
  /** 向き(+1 右、-1 左) */
  facing: number;
  /** コマ番号 */
  frame: number;
};

export function creatureState(
  t: number,
  on: boolean,
  hopHeight = 0.55,
  jitterAmt = 1,
): CreatureState {
  const loopT = ((t % STRAIGHT_AHEAD_LOOP) + STRAIGHT_AHEAD_LOOP) % STRAIGHT_AHEAD_LOOP;
  const frame = Math.floor(loopT * STRAIGHT_AHEAD_FPS);
  // on はコマ単位で時刻を止める(1コマずつ描く)。off は滑らかに補間する
  const drawT = on ? frame / STRAIGHT_AHEAD_FPS : loopT;
  const dph = drawT / STRAIGHT_AHEAD_LOOP;
  const travel = dph < 0.5 ? dph * 2 : 2 - dph * 2;
  const facing = dph < 0.5 ? 1 : -1;
  const hopPh = (travel * 6) % 1;
  const hopY = Math.sin(hopPh * Math.PI) * hopHeight;
  const jitter = on ? (hash1(frame, 7107) - 0.5) * 0.07 * jitterAmt : 0;
  const squashBase = hopY < 0.03 ? 0.72 : 1 + hopY * 0.45;
  const squash = on ? squashBase + (hash1(frame, 3301) - 0.5) * 0.10 * jitterAmt
    : 1 + (squashBase - 1) * 0.45;
  return {
    x: -2.1 + travel * 4.2 + jitter,
    y: hopY,
    squash,
    tilt: facing * (hopPh - 0.5) * (on ? 0.55 : 0.25),
    earLag: Math.sin(dph * Math.PI * 2 * 6 - 1.2) * (on ? 0.5 : 0.2),
    facing,
    frame,
  };
}

