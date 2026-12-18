/* 頭だけ振り向く(視線追従) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "head-turn-tracking",
  cat: "motion-character",
  kind: "motion",
  order: 150,
  title: "頭だけ振り向く(視線追従)",
  aka: ["Head Turn", "振り向き", "首の回転"],
  summary: "体は正面のまま、頭だけが動く相手を追って振り向く動き。首の回れる範囲で止め、少し遅れて追うことで、注意が向いていることが伝わる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "頭も正面のまま", on: "頭だけが相手を追う" },
  values: ["首の範囲 ±55° で止める", "追従の遅れ 0.18s", "相手は左右 ±1.8 を往復", "体は正面のまま"],
  related: ["look-at-target", "idle-breathing", "hold-pose-timing", "secondary-motion"]
};
export default meta;
