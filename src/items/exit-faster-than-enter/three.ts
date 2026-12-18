/* 退場は入場より速く弱く(Three.js)
   画面が切り替わるとき、去る要素は短く弱く消し、来る要素は丁寧に入れる。
   注意は新しい内容へ移り、去るものに奪われない。 */
import * as THREE from "three";

export const EXIT_LOOP = 6;
/** 入場にかける時間 [s] */
export const ENTER_SEC = 0.55;
/** 退場にかける時間 [s](on のとき)。off では入場と同じ */
export const EXIT_SEC = 0.2;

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
