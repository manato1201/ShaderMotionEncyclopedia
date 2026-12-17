/* まばたきと視線移動の協調 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blink-saccade-coordination",
  cat: "body",
  kind: "motion",
  order: 2110,
  title: "まばたきと視線移動の協調",
  aka: ["Blink-Saccade Coordination"],
  summary: "視線は滑らかに動かず跳躍し、その跳躍の間にまばたきが重なることがある。デモでは放射の開閉をまばたきの模式として見せ、視線の跳躍との同期は考え方として示す。",
  loop: 4,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "視線が滑らかに移動する", on: "跳躍とまばたきが同期する" },
  values: ["loop 4s", "count 12 · freq 10", "cycles 3 / loop · amp 0.36", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
