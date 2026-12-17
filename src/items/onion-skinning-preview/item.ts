/* オニオンスキン(前後コマの重ね表示) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "onion-skinning-preview",
  cat: "interpolation",
  kind: "motion",
  order: 2540,
  title: "オニオンスキン(前後コマの重ね表示)",
  aka: ["Onion Skinning"],
  summary: "前後の姿勢を重ねると、間隔の偏りや軌跡の折れが一目で分かり、中割りの判断がしやすくなる。デモでは前後の姿勢が薄く重なる関節の列として見せる。",
  loop: 10,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "現在のコマだけが見える", on: "前後のコマが薄く重なる" },
  values: ["loop 10s", "count 38 · freq 10", "cycles 1 / loop · amp 0.24", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
