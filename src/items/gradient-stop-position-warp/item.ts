/* 色停留点の位置による勾配の偏り — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gradient-stop-position-warp",
  cat: "interpolation",
  kind: "motion",
  order: 2200,
  title: "色停留点の位置による勾配の偏り",
  aka: ["Gradient Stop Positions"],
  summary: "同じ色の並びでも停留点の位置を寄せると、その色の帯が細くなり移り変わりが急になる。デモでは帯の幅が偏った色の並びとして見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "等間隔で均等な帯", on: "位置の偏りで帯幅が変わる" },
  values: ["loop 10s", "count 76 · freq 8", "cycles 4 / loop · amp 0.37", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
