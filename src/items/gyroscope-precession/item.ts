/* ジャイロの歳差(トルクで軸が回る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gyroscope-precession",
  cat: "physics",
  kind: "motion",
  order: 1090,
  title: "ジャイロの歳差(トルクで軸が回る)",
  aka: ["Gyroscope", "ジャイロスコープ", "歳差運動"],
  summary: "回転する円盤に重力のトルクがかかると、軸は倒れる代わりに横へ回る。歳差の速さはトルクを角運動量で割ったもので、自転が速いほどゆっくりになる。",
  loop: 8,
  uses: ["diagram", "product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "回転なし(倒れる)", on: "回転あり(歳差で回る)" },
  values: ["I 0.04 · ω 12.6 rad/s", "L = I·ω ≈ 0.50", "τ ≈ 0.39 → Ω 0.785 rad/s", "歳差 1 回転 / 8s"],
  related: ["spinning-top", "rolling-ball", "rope-swing"],
};
export default meta;
