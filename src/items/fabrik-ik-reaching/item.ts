/* FABRIK法(前後への到達反復) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fabrik-ik-reaching",
  cat: "constraints",
  kind: "motion",
  order: 2030,
  title: "FABRIK法(前後への到達反復)",
  aka: ["FABRIK IK"],
  summary: "角度でなく位置を直接動かすため、骨の長さを保ちながら先端を目標へ寄せられる。デモでは連なりの動きを、各点の置き直しの模式として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "角度の計算が必要", on: "位置の置き直しで骨長を保持" },
  values: ["loop 6s", "count 26 · freq 5", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
