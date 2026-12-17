/* TAAのジッターと再投影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "taa-jitter-reprojection",
  cat: "sampling",
  kind: "shader",
  order: 2080,
  title: "TAAのジッターと再投影",
  aka: ["Temporal Anti-Aliasing"],
  summary: "少しずつずらして描いたフレームを、動きに合わせて重ね直すことで画素内の情報を集める。デモでは点群の位置が周期で移る様子として、ずらして集める考え方をなぞらえる。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "毎フレーム階段がちらつく", on: "履歴が集まり輪郭が安定する" },
  values: ["loop 6s", "count 27 · freq 12", "cycles 4 / loop · amp 0.27", "#10002b → #9d4edd → #e0aaff"],
};
export default meta;
