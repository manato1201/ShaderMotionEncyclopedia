/* sRGBとリニア変換 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "srgb-linear-conversion",
  cat: "colorscience",
  kind: "shader",
  order: 2010,
  title: "sRGBとリニア変換",
  aka: ["sRGB / Linear Workflow"],
  summary: "光の足し算や補間は物理量に比例するリニア空間で行うと、中間が符号化値の平均より明るく保たれる。デモでは勾配の板として、符号化のままの混色とリニア混色の中間の違いをなぞらえる。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "符号化値のまま平均し中間が暗い", on: "リニアで平均し明るさが保たれる" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.18", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;
