/* 退場は入場より速く弱く — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "exit-faster-than-enter",
  cat: "uimotion",
  kind: "motion",
  order: 2080,
  title: "退場は入場より速く弱く",
  aka: ["Exit-Enter Pairing"],
  summary: "去るものに注意を奪われず、来るものへ視線が移るため、変化の主役が明確になる。デモでは要素の組み立てと解体の往復を入退場の模式として見せ、退場を短くする時間差は考え方として示す。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "退場と入場が同じ強さ", on: "退場は短く、入場は丁寧" },
  values: ["loop 6s", "count 61 · freq 10", "cycles 4 / loop · amp 0.53", "#9d174d → #f9a8d4 → #60a5fa"],
};
export default meta;
