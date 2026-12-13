/* モーフ(形が溶けて別の形になる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "morph-transition",
  cat: "transition",
  kind: "motion",
  order: 1080,
  title: "モーフ(形が溶けて別の形になる)",
  aka: ["Morph Transition", "モーフィング"],
  summary: "主役の形そのものが溶けて別の形へ変わり、背景も一緒に次の場面へ移るつなぎ方。同じ物が姿を変えたように見えるので、変身や成長、製品の世代交代の表現に向く。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "形を溶かして別の形にする" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "球 半径 0.55 → 輪 大半径 0.55・小半径 0.22",
    "頂点 49 × 33 の格子で補間",
    "色も青緑→琥珀へ補間、ease inOutCubic",
  ],
  related: ["cross-dissolve-scenes", "blur-transition", "squash-stretch"],
};
export default meta;
