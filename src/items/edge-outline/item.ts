/* 輪郭線(深度と法線の差) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "edge-outline",
  cat: "shader-post",
  kind: "shader",
  order: 140,
  title: "輪郭線(深度と法線の差)",
  aka: ["Edge Detection Outline", "Sobel Outline", "セル画の線", "ポストエフェクトの輪郭"],
  summary: "描き終えた画面の深度と法線を隣の画素と比べ、深度が大きく飛ぶ所(外形・重なり)と面の向きが急に変わる所(折れ目)に線を引く。形ごとに設定しなくても、画面全体がセル画のような線画になる。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "線なし", on: "深度・法線の段差に線" },
  values: ["深度の差の比 > 0.03", "法線の差 1 − cos > 0.35", "線の太さ 2px · 上下左右 4 点", "描画先 800 × 500"],
  related: ["ordered-dither", "radial-blur", "toon-ramp"]
};
export default meta;
