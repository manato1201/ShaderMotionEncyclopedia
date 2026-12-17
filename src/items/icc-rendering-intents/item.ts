/* ICCレンダリングインテント — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "icc-rendering-intents",
  cat: "colorscience",
  kind: "shader",
  order: 2290,
  title: "ICCレンダリングインテント",
  aka: ["ICC Rendering Intents"],
  summary: "知覚優先は全体の関係を保ち、相対色度は域内の色を正確に保つ。デモでは勾配の板として、色域の違う帯への写し方の違いをなぞらえる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "写し方は一つだと思う", on: "目的で写し方が変わる" },
  values: ["loop 8s", "count 16 · freq 3", "cycles 1 / loop · amp 0.225", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;
