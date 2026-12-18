/* ヒットストップ(当たった瞬間の静止) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hit-stop-freeze-impact",
  cat: "motion-special",
  kind: "motion",
  order: 60,
  title: "ヒットストップ(当たった瞬間の静止)",
  aka: ["Hit Stop"],
  summary: "剣が当たった瞬間だけ時間を止めると、衝撃が目に焼き付いて一撃が重く感じられる。格闘やアクションの打撃感を作る定番の演出。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "止まらず衝撃が一瞬に過ぎる", on: "当たった瞬間に時間が止まる" },
  values: ["loop 6s", "静止 0.62s", "時間倍率 ×0"],
};
export default meta;
