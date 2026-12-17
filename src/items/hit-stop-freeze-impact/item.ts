/* ヒットストップ(一瞬の時間停止) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hit-stop-freeze-impact",
  cat: "interpolation",
  kind: "motion",
  order: 2470,
  title: "ヒットストップ(一瞬の時間停止)",
  aka: ["Hit Stop"],
  summary: "一瞬だけ時間を止めると衝撃の瞬間が引き伸ばされて読め、再開の勢いとの対比で重さが出る。デモでは放射状の要素の開閉として、衝撃の所で動きを止める考え方を見せる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "衝撃が一瞬に過ぎる", on: "衝撃で一瞬止まる" },
  values: ["loop 6s", "count 62 · freq 15", "cycles 2 / loop · amp 0.27", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
