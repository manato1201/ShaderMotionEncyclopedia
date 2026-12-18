// テキストスクランブル(Three.js)
// 文字が記号に化けながら左から順に確定していく。確定前の文字は高速で入れ替わり、
// 確定した文字は静止する。off では文字がそのまま浮かび上がる。
import { clamp, hash1, smoothstep } from "../../kit/math";

/** ループ秒数 */
export const TEXT_SCRAMBLE_LOOP = 6;
/** 表示する文字 */
export const SCRAMBLE_TEXT = "SHADER MOTION";
const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$*+=<>";

export type ScrambleState = {
  /** 表示する文字列(確定済み + 化けた文字) */
  text: string;
  /** 確定した文字数(空白を除く) */
  resolved: number;
  /** 全体の文字数(空白を除く) */
  total: number;
  /** 不透明度 0..1 */
  alpha: number;
  /** 入れ替えのコマ番号 */
  frame: number;
};

export function scrambleState(
  t: number,
  on: boolean,
  scrambleRate = 18,
  resolveAmt = 1,
): ScrambleState {
  const loopT = ((t % TEXT_SCRAMBLE_LOOP) + TEXT_SCRAMBLE_LOOP) % TEXT_SCRAMBLE_LOOP;
  const ph = loopT / TEXT_SCRAMBLE_LOOP;
  const frame = Math.floor(loopT * scrambleRate);
  const alpha = smoothstep(0, 0.06, ph) * (1 - smoothstep(0.9, 1, ph));
  const letters = [...SCRAMBLE_TEXT].filter((c) => c !== " ").length;
  if (!on) {
    return { text: SCRAMBLE_TEXT, resolved: letters, total: letters, alpha, frame };
  }
  const progress = clamp((ph - 0.06) / (0.52 / resolveAmt), 0, 1);
  let letterIndex = 0;
  let resolved = 0;
  let text = "";
  for (const ch of SCRAMBLE_TEXT) {
    if (ch === " ") { text += " "; continue; }
    const threshold = (letterIndex + 1) / letters;
    if (progress >= threshold) {
      text += ch;
      resolved++;
    } else {
      const pick = Math.floor(hash1(frame * 31 + letterIndex * 7, 9103) * CHARSET.length);
      text += CHARSET[pick % CHARSET.length];
    }
    letterIndex++;
  }
  return { text, resolved, total: letters, alpha, frame };
}
