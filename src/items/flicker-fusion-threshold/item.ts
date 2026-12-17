/* ちらつき融合と残像の持続 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flicker-fusion-threshold",
  cat: "interpolation",
  kind: "motion",
  order: 2460,
  title: "ちらつき融合と残像の持続",
  aka: ["Flicker Fusion Threshold"],
  summary: "点滅の間隔が短いほど明滅は消えて平均の明るさに見え、明るさや視野の位置で境目が変わる。デモでは放射状の要素の開閉と中心の膨らみとして、明滅が連続へ近づく様子を見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "明滅がはっきり見える", on: "融合して連続に見える" },
  values: ["loop 5s", "count 55 · freq 12", "cycles 1 / loop · amp 0.22", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
