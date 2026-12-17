/* 位相の剰余によるシームレスループ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-wrap-seamless-loop",
  cat: "interpolation",
  kind: "motion",
  order: 2350,
  title: "位相の剰余によるシームレスループ",
  aka: ["Phase Wrap Loop"],
  summary: "位相を周期の剰余で表し、変化の係数を整数周期にそろえると、ループの頭と尾が一致する。デモでは継ぎ目なく巡る要素の並びとして見せる。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "頭と尾で跳ぶ繰り返し", on: "継ぎ目なく巡る繰り返し" },
  values: ["loop 4s", "count 51 · freq 5", "cycles 2 / loop · amp 0.43", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
