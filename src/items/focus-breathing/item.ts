/* ピント移動で画角が変わる呼吸 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "focus-breathing",
  cat: "camera",
  kind: "motion",
  order: 2290,
  title: "ピント移動で画角が変わる呼吸",
  aka: ["Focus Breathing"],
  summary: "ピントを送るだけで画面の縁が動くと、静止したはずの構図が揺れて見える。デモでは球面上の同心円の広がりとして、画角がわずかに拡縮する模式を見せる。",
  loop: 10,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "ピントを変えても画角は不変", on: "ピント移動で画が拡縮する" },
  values: ["loop 10s", "count 60 · freq 9", "cycles 2 / loop · amp 0.24", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
