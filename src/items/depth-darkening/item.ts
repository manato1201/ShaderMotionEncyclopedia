/* 遠いほど暗く落とす(明度で奥行き) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-darkening",
  cat: "depth",
  kind: "motion",
  order: 1000,
  title: "遠いほど暗く落とす(明度で奥行き)",
  aka: ["Depth Darkening", "明度のグラデーション"],
  summary: "同じ色の物を奥へ並べ、遠い物ほど明度を落とす。形や大きさを変えなくても、明るさの階段だけで前後の順序が読めるようになる。暗い舞台では霧よりも素直に効く手がかり。",
  loop: 8,
  uses: ["film", "game", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "全部同じ明るさ", on: "遠いほど暗くする" },
  values: ["7 体 · 間隔 1.7", "明度 ×1.00 → ×0.28", "係数 1 − 0.72·(i/6)", "カメラ横揺れ ±0.35"],
  related: ["aerial-perspective", "color-temperature-depth", "atmospheric-haze-layers"],
};
export default meta;
