/* リフレクティブシャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reflective-shadow-maps",
  cat: "lighting",
  kind: "shader",
  order: 2700,
  title: "リフレクティブシャドウマップ",
  aka: ["Reflective Shadow Maps"],
  summary: "影地図の各画素は光を受けた面の情報を持つため、それらを仮想光源として集めれば一回の跳ね返りを近似できる。デモでは光源側の面の色が周囲へ広がる様子として見せる。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "影だけの地図", on: "面の情報を持つ地図" },
  values: ["loop 10s", "count 22 · freq 5", "cycles 4 / loop · amp 0.55", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;
