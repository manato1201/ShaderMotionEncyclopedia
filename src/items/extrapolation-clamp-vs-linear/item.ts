/* 外挿の扱い(クランプと線形延長) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "extrapolation-clamp-vs-linear",
  cat: "interpolation",
  kind: "motion",
  order: 2230,
  title: "外挿の扱い(クランプと線形延長)",
  aka: ["Extrapolation Clamp vs Linear"],
  summary: "補間の範囲を越えた入力では、止める方式は安全だが停滞し、延長する方式は勢いが続く代わりに暴れやすい。デモでは端を越えて止まる並びと伸び続ける並びとして見せる。",
  loop: 6,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "範囲外の扱いが不定", on: "止めるか伸ばすかを選ぶ" },
  values: ["loop 6s", "count 24 · freq 4", "cycles 3 / loop · amp 0.52", "#e63946 → #f1fa8c → #457b9d"],
};
export default meta;
