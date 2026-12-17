/* ジャンプカットで時間を跳ばす — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jump-cut-discontinuity",
  cat: "camera",
  kind: "motion",
  order: 2160,
  title: "ジャンプカットで時間を跳ばす",
  aka: ["Jump Cut"],
  summary: "同じ画の中で姿勢だけが跳ぶと、時間の経過と落ち着かなさが伝わる。デモの棒の列は構図の模式にとどめ、位相の跳び自体は時間省略の考え方として示す。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "時間が連続して流れる", on: "同じ構図で姿勢が跳ぶ" },
  values: ["loop 4s", "count 48 · freq 7", "cycles 4 / loop · amp 0.24", "#a5d6a7 → #2e7d32 → #fff59d"],
};
export default meta;
