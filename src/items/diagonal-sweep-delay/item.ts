/* 斜めの掃引(列+行で遅らせる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diagonal-sweep-delay",
  cat: "motion-ui",
  kind: "motion",
  order: 110,
  title: "斜めの掃引(列+行で遅らせる)",
  aka: ["Diagonal Sweep", "斜めの波"],
  summary: "格子の遅れを列と行の和で決めると、左奥の角から右手前の角へ斜めの帯が掃いていく。同じ和の場所は同時に動くので、波の前線はまっすぐな斜線になる。",
  loop: 6,
  uses: ["ui", "film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全部いっせいに上下する", on: "列と行の和で遅らせる" },
  values: ["9×7 = 63 本 · 間隔 0.42", "遅れ = (列 + 行) / 14 × 2.4s", "開始 0.4s · 山の幅 1.2s", "高さ 0.35 → 1.05"],
  related: ["grid-wave-delay", "spiral-delay-order", "pendulum-wave"]
};
export default meta;
