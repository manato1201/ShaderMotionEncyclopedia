/* ループの継ぎ目を溶かすクロスフェード — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "loop-boundary-crossfade",
  cat: "motion-basic",
  kind: "motion",
  order: 140,
  title: "ループの継ぎ目を溶かすクロスフェード",
  aka: ["Loop Crossfade", "シームレスループ"],
  summary: "ループの尾と頭を重ねる区間を設けると、姿勢の跳びが薄い二重像へ置き換わって継ぎ目が和らぐ。踊る人物の動きは終わりと始まりの姿勢が違うが、onでは境目で2つの姿勢が溶け合い、offでは境目で姿勢が跳ぶ。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "境目で姿勢が跳ぶ", on: "境目で姿勢が溶け合う" },
  values: ["loop 5s", "重ね区間 18%", "二重像 2体"],
};
export default meta;
