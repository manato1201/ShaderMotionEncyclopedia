/* Akimaスプライン(外れ点に引きずられにくい) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "akima-spline",
  cat: "interpolation",
  kind: "motion",
  order: 2070,
  title: "Akimaスプライン(外れ点に引きずられにくい)",
  aka: ["Akima Spline"],
  summary: "急変する区間の影響を弱めて接線を決めるため、突出した点の周りでもうねりが広がりにくい。デモでは突出点の近くでだけ曲がる軌跡として見せる。",
  loop: 5,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "うねりが遠くまで広がる", on: "突出点の近くでだけ曲がる" },
  values: ["loop 5s", "count 58 · freq 8", "cycles 3 / loop · amp 0.48", "#e63946 → #f1fa8c → #457b9d"],
};
export default meta;
