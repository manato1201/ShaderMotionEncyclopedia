/* 境界のゴム抵抗 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rubber-band-boundary",
  cat: "motion-ui",
  kind: "motion",
  order: 360,
  title: "境界のゴム抵抗",
  aka: ["ラバーバンド", "Rubber banding"],
  summary: "リストの端を越えて引っ張ると動きが重くなり、離すと弾んで戻る。行き止まりであることが言葉なしに分かる、スクロールの定番フィードバック。",
  loop: 6,
  uses: ["ui"],
  impressions: ["tense", "explanatory"],
  compare: { off: "端で急に止まる", on: "端を越えると重くなり、離すと戻る" },
  values: ["loop 6s", "行き過ぎ 最大 0.41 m"],
};
export default meta;
