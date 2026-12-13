/* 短縮(向きで見かけの長さが縮む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "foreshortening-scale",
  cat: "depth",
  kind: "motion",
  order: 1030,
  title: "短縮(向きで見かけの長さが縮む)",
  aka: ["Foreshortening", "短縮法"],
  summary: "長い物が視線の向きへ倒れると、画面上の長さは角度のコサインで縮む。実寸は変わらないのに短く見えるので、向きそのものが奥行きの手がかりになる。",
  loop: 8,
  uses: ["film", "diagram", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "横向きのまま", on: "視線へ倒して短縮させる" },
  values: ["梁の実寸 3.6", "角度 0° → 68°", "見かけ 3.6·cosθ", "周期 8s で往復"],
  related: ["relative-height-cue", "scale-reference-object", "vanishing-point-guide"],
};
export default meta;
