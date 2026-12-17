/* イメージキルティング(継ぎ目の最適化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "image-quilting-synthesis",
  cat: "procedural",
  kind: "shader",
  order: 2320,
  title: "イメージキルティング(継ぎ目の最適化)",
  aka: ["Image Quilting"],
  summary: "見本の質感を保ちながら、繰り返しの周期が目立ちにくい大きな面が得られる。デモでは継ぎ目の見えない大きな面として見せ、周期の見える繰り返しとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "周期の見える繰り返し", on: "継ぎ目の見えない大きな面" },
  values: ["loop 4s", "count 39 · freq 16", "cycles 2 / loop · amp 0.3", "#577590 → #f3ca40 → #f2f2f2"],
};
export default meta;
