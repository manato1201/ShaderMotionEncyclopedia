/* タップ起点の波紋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "causal-origin-emanation",
  cat: "motion-ui",
  kind: "motion",
  order: 40,
  title: "タップ起点の波紋",
  aka: ["タップ波紋", "Ripple"],
  summary: "触れた場所から波紋が広がり近い要素から順に反応すると、どの操作が何を引き起こしたかが迷わない。起点のない一斉の反応では因果が読めない。",
  loop: 5,
  uses: ["ui", "game"],
  impressions: ["tense", "explanatory"],
  compare: { off: "全部いっせいに光る", on: "触れた場所から波紋が広がる" },
  values: ["loop 5s", "アイコン 20 個", "波紋半径 最大 2.6"],
};
export default meta;
