/* ポスタライズ(階調を減らす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "posterize",
  cat: "shader-post",
  kind: "shader",
  order: 380,
  title: "ポスタライズ(階調を減らす)",
  aka: ["Posterize", "階調削減"],
  summary: "色を決まった段数へ丸めると、なめらかなグラデーションが段の境目で切れた面になる。段数を減らすほど、印刷物のような平たい見た目になる。",
  loop: 6,
  uses: ["film", "ui", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "なめらか", on: "4 段階" },
  values: ["steps 4", "各成分の段は 0・1/3・2/3・1"],
  related: ["film-grain", "depth-fog"]
};
export default meta;
