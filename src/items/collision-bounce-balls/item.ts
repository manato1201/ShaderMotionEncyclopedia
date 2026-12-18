/* 球の衝突(運動量の受け渡し) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "collision-bounce-balls",
  cat: "motion-physics",
  kind: "motion",
  order: 80,
  title: "球の衝突(運動量の受け渡し)",
  aka: ["Elastic Collision", "弾性衝突", "運動量保存"],
  summary: "二つの球がぶつかると、運動量と運動エネルギーの保存から衝突後の速度が決まる。質量 2 と 1 の球では、重い方が止まり、軽い方が速く跳ね返る。",
  loop: 5,
  uses: ["game", "diagram", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "すり抜ける(衝突なし)", on: "弾性衝突で速度が変わる" },
  values: ["m1 2 · m2 1", "v1 1.2 · v2 −0.6", "衝突後 v1' 0 · v2' 1.8", "衝突前後の運動量 1.8"],
  related: ["friction-slide", "rolling-ball", "bounce-decay"]
};
export default meta;
