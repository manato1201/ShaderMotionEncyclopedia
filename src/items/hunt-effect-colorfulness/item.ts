/* Hunt効果 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hunt-effect-colorfulness",
  cat: "colorscience",
  kind: "shader",
  order: 2210,
  title: "Hunt効果",
  aka: ["Hunt Effect"],
  summary: "暗い環境で決めた色は明るい表示では鮮やかさが増して見える。デモでは球の表面の同心円として、明るさ水準で鮮やかさが変わる考え方をなぞらえる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "明るさを変えても鮮やかさは同じと思う", on: "明るい場で鮮やかさが増す" },
  values: ["loop 4s", "count 56 · freq 7", "cycles 1 / loop · amp 0.27", "#0b3954 → #087e8b → #bfd7ea"],
};
export default meta;
