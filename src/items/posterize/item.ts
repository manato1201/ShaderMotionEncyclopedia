/* ポスタライズ(階調を減らす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "posterize",
  cat: "shader-post",
  kind: "shader",
  order: 380,
  title: "ポスタライズ(階調を減らす)",
  aka: ["Posterize", "階調削減"],
  summary: "色を決まった段数へ丸めると、なめらかなグラデーションが段の境目で切れた面になる。夕焼けの空と湖で比べると、段数を減らすほど印刷物のような平たい見た目になる。",
  loop: 6,
  uses: ["film", "ui", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "なめらかな夕焼け", on: "夕焼けが6段階に切れる" },
  values: ["steps 6", "各成分は6段階へ丸める"],
  related: ["film-grain", "depth-fog"]
};
export default meta;
