/* ハルトン列の低食い違い標本 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "halton-low-discrepancy",
  cat: "sampling",
  kind: "shader",
  order: 2140,
  title: "ハルトン列の低食い違い標本",
  aka: ["Halton Sequence"],
  summary: "決まった規則で点を打つだけで、乱数より早く空間全体へ均一に広がる。デモでは点群の散らばりとして、空白を埋めていく順序の考え方をなぞらえる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "乱数では埋まり方にむらが出る", on: "決定的な列で均一に埋まる" },
  values: ["loop 8s", "count 25 · freq 3", "cycles 2 / loop · amp 0.29", "#ff6b35 → #004e89 → #f7c548"],
};
export default meta;
