/* 光学流の膨張中心と進行方向 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "optic-flow-expansion-center",
  cat: "depth",
  kind: "motion",
  order: 2120,
  title: "光学流の膨張中心と進行方向",
  aka: ["Focus of Expansion in Optic Flow"],
  summary: "前進すると周囲の像は進行方向の点を中心に外へ流れ、同じ距離では中心から離れるほど速くなる。中心の位置を読むことで、向かっている先が分かる。デモでは一点から放射状に広がる流れと、その中心の移動として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "中心のない一様な流れ", on: "中心が方向を示す流れ" },
  values: ["loop 5s", "count 42 · freq 8", "cycles 4 / loop · amp 0.195", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;
