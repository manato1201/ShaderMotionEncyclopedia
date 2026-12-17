/* 分離軸定理(SAT) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "separating-axis-theorem",
  cat: "physics",
  kind: "motion",
  order: 2100,
  title: "分離軸定理(SAT)",
  aka: ["Separating Axis Theorem"],
  summary: "候補となる軸ごとに射影を比べ、全ての軸で重なるときだけ衝突と判定できる。デモでは軸ごとに射影の帯が重なるか離れるかとして見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "calm"],
  compare: { off: "距離だけで判定する", on: "軸ごとの射影で判定する" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
