/* ラフォーチュンのローブ表現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lafortune-lobes",
  cat: "lighting",
  kind: "shader",
  order: 2130,
  title: "ラフォーチュンのローブ表現",
  aka: ["Lafortune Lobes"],
  summary: "反射の山を複数置き、その向きと形を変えることで、実測BRDFの複雑な形を近似できる。デモでは球面に複数の艶の山が現れる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "山が一つの反射", on: "複数ローブの和の反射" },
  values: ["loop 4s", "count 64 · freq 4", "cycles 4 / loop · amp 0.5", "#ffd166 → #7ec8ff → #2b3a55"],
};
export default meta;
