/* 細分割曲面(Catmull-Clark) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "catmull-clark-subdivision",
  cat: "shader-procedural",
  kind: "shader",
  order: 40,
  title: "細分割曲面(Catmull-Clark)",
  aka: ["Catmull-Clark Subdivision"],
  summary: "粗い制御ケージを面点・辺点・頂点更新の規則で割り続けると、角が丸まって滑らかな曲面へ近づく。モデリングで素体を滑らかにする基本技法で、デモは実際に 3 段階まで割る。",
  loop: 4,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "粗い制御ケージのまま", on: "割るほど滑らかな曲面へ" },
  values: ["loop 4s", "レベル 0〜3", "面 6 → 384"],
};
export default meta;
