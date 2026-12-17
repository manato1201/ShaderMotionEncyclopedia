/* ポーズ空間補正の組合せと干渉 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pose-space-corrective-blendshape",
  cat: "deform",
  kind: "shader",
  order: 2060,
  title: "ポーズ空間補正の組合せと干渉",
  aka: ["Pose-Space Corrective Combination"],
  summary: "複数関節の補正形状を関節角度の駆動量で重み付けして加算し、同時適用時の二重補正や干渉を抑える。デモでは肘と肩を同時に曲げても、補正が重なりすぎず形が保たれる様子として見せる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "補正が二重にかかる関節", on: "干渉を抑えて合成された補正" },
  values: ["loop 8s", "count 72 · freq 11", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;
