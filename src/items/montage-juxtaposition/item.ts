/* 並置で新しい意味を作る — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "montage-juxtaposition",
  cat: "camera",
  kind: "motion",
  order: 2140,
  title: "並置で新しい意味を作る",
  aka: ["Montage Juxtaposition"],
  summary: "画の意味は前後の画との関係で変わる。デモでは棒の列の組み合わせとして、並置で印象が変わる模式を見せる。",
  loop: 8,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "画が単独で意味を持つ", on: "並置で新しい意味が生まれる" },
  values: ["loop 8s", "count 32 · freq 3", "cycles 2 / loop · amp 0.54", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
