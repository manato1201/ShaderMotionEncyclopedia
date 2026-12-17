/* 色覚特性のシミュレーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "color-vision-simulation",
  cat: "colorscience",
  kind: "shader",
  order: 2180,
  title: "色覚特性のシミュレーション",
  aka: ["Color Vision Deficiency Simulation"],
  summary: "赤と緑の対など、特定の色の組み合わせが近づいて見える。デモでは点の格子の板として、色票同士が型ごとに寄る考え方をなぞらえる。",
  loop: 6,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "通常の見えで色分けする", on: "型ごとに寄る色の対が見える" },
  values: ["loop 6s", "count 35 · freq 12", "cycles 2 / loop · amp 0.54", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
