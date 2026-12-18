/* 割り込み可能で可逆な遷移(Three.js)
   開く途中で気が変わっても、現在の位置から滑らかに戻れる遷移。
   進み具合を「今の値」として持ち、目標を切り替えるだけなので位置が跳ばない。 */
import * as THREE from "three";
import { clamp, ease } from "../../kit/math";

export const REVERSIBLE_LOOP = 8;
/** 開閉にかける時間 [s](全行程) */
export const TRAVEL_SEC = 1.6;

/**
 * 目標の切り替え列から進み具合 0..1 を求める。
 * on: 切り替えのたびに現在値から反転する。
 * off: 動きが終わるまで次の操作を受け付けず、最後まで開いてから閉じる。
 */
export function drawerProgress(t: number, on: boolean): { value: number; target: number; accepted: boolean } {
  // 操作の時刻: 開く→途中で閉じる→途中で開く→閉じる
  const taps = [0.6, 1.5, 2.3, 4.4];
  let target = 0;
  let from = 0;
  let start = -99;
  let accepted = true;
  const valueAt = (time: number) => {
    const k = clamp((time - start) / (TRAVEL_SEC * Math.abs(target - from) || 1));
    return from + (target - from) * ease.inOutCubic(k);
  };
  for (const tap of taps) {
    if (t < tap) break;
    const moving = Math.abs(valueAt(tap) - target) > 0.001;
    if (!on && moving) {
      accepted = false;
      continue; // 受け付けない: 目標はそのまま
    }
    accepted = true;
    from = valueAt(tap);
    target = target === 1 ? 0 : 1;
    start = tap;
  }
  // ループ末尾では閉じ切って頭に戻る
  if (t > 6.6) {
    const k = clamp((t - 6.6) / 1.2);
    return { value: valueAt(6.6) * (1 - ease.inOutCubic(k)), target: 0, accepted };
  }
  return { value: valueAt(t), target, accepted };
}

/** アプリ画面のカード(見出し帯と本文行を描いたテクスチャ) */
export function cardTexture(title: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const g = c.getContext("2d");
  if (!g) throw new Error("2D canvas が使えない");
  g.fillStyle = "#f4f1ea";
  g.beginPath();
  g.roundRect(0, 0, 512, 160, 26);
  g.fill();
  g.fillStyle = accent;
  g.beginPath();
  g.arc(56, 56, 30, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#23262b";
  g.font = "bold 44px sans-serif";
  g.fillText(title, 108, 72);
  g.fillStyle = "#b9b3a6";
  g.beginPath();
  g.roundRect(108, 96, 320, 18, 9);
  g.roundRect(108, 126, 220, 18, 9);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
