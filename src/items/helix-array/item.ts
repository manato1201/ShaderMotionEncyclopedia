/* 二重らせんの並び(位相で回す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "helix-array",
  cat: "array",
  kind: "motion",
  order: 1140,
  title: "二重らせんの並び(位相で回す)",
  aka: ["Helix Array", "らせん配列"],
  summary: "球を 2 本のらせんに並べ、全体をゆっくり回す。各段の角度は段番号に比例するので、並びそのものがねじれた形になり、横木が 2 本の関係を見せる。",
  loop: 8,
  uses: ["diagram", "film", "product"],
  impressions: ["calm", "dreamy"],
  compare: { off: "2 列の直線に並べる", on: "二重らせんに並べて回す" },
  values: ["24 段 × 2 本 = 48 個 · 半径 0.85", "角度 = 段 / 23 × 720° + 時刻 / 8s × 360°", "高さ 0.35 → 2.88 · 段間隔 0.11", "横木は 2 段ごと"],
  related: ["spiral-delay-order", "phyllotaxis-growth", "lissajous-swarm"],
};
export default meta;
