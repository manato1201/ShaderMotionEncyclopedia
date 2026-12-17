/* Helmholtz-Kohlrausch効果 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "helmholtz-kohlrausch-brightness",
  cat: "colorscience",
  kind: "shader",
  order: 2230,
  title: "Helmholtz-Kohlrausch効果",
  aka: ["Helmholtz-Kohlrausch Effect"],
  summary: "輝度だけでそろえた色面と灰色面では、色面の方が明るく感じられる。デモでは棒の列の高さの違いとして、輝度と明るさ知覚のずれをなぞらえる。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "輝度が同じなら明るさも同じと思う", on: "鮮やかな色が明るく見える" },
  values: ["loop 6s", "count 70 · freq 13", "cycles 3 / loop · amp 0.36", "#6d597a → #b56576 → #eaac8b"],
};
export default meta;
