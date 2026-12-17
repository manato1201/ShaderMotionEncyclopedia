/* 凸凹の反転知覚 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "convexity-concavity-reversal",
  cat: "depth",
  kind: "motion",
  order: 2210,
  title: "凸凹の反転知覚",
  aka: ["Convexity-Concavity Reversal"],
  summary: "凹んだ面の像は、光源の仮定次第で出っ張った面としても読める。読みが切り替わると、奥行きの向き全体が反転して感じられる。デモでは凸と凹の読みが入れ替わる面の明暗として見せる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "読みが一つに定まる面", on: "反転する凹凸の面" },
  values: ["loop 4s", "count 42 · freq 7", "cycles 1 / loop · amp 0.15", "#606c38 → #dda15e → #283618"],
};
export default meta;
