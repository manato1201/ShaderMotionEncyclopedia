/* 深度フォグ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-fog",
  cat: "shader-weather",
  kind: "shader",
  order: 90,
  title: "深度フォグ",
  aka: ["Depth Fog", "霧", "フォグ"],
  summary: "深度テクスチャからカメラ前方への深度を出し、指数で霧の濃さを決めて遠い所ほど霧の色へ寄せる。物体ごとに霧を設定しなくても、画面全体に奥行きの空気感が出る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "なし", on: "遠いほど霧の色へ寄る" },
  values: ["density 0.10", "濃さ = 1 − exp(−density × 深度)"],
  related: ["film-grain", "posterize"]
};
export default meta;
