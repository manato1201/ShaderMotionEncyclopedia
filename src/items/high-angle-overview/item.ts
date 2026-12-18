/* ハイアングル(見下ろして全体を) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "high-angle-overview",
  cat: "motion-camera",
  kind: "motion",
  order: 120,
  title: "ハイアングル(見下ろして全体を)",
  aka: ["High Angle", "俯瞰"],
  summary: "カメラを高い位置に置いて見下ろし、人物と周囲の配置を一度に見せる。真上ほど図面にはならず、空間の広がりと位置関係が同時に読める。",
  loop: 8,
  uses: ["film", "game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "目の高さから見る", on: "ハイアングル(高さ 5.6)" },
  values: ["カメラ高さ 5.6", "俯角 約 38〜43°", "横へ -3.4 → 3.4 移動", "FOV 40°"],
  related: ["top-down-shot", "low-angle-hero", "pull-back-reveal", "pedestal-up-down"]
};
export default meta;
