/* 制約で組み上がるタイル生成(波動関数崩壊) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wave-function-collapse",
  cat: "shader-procedural",
  kind: "shader",
  order: 760,
  title: "制約で組み上がるタイル生成(波動関数崩壊)",
  aka: ["Wave Function Collapse"],
  summary: "局所的な隣接規則だけから、大域的に矛盾のない模様が組み上がる生成手法。デモは島の街が中心から確定し、道路が十字から全部つながる様子を見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "無作為配置・道路が途切れる", on: "制約を満たして組み上がる" },
  values: ["loop 5s", "9 × 9 タイル", "道路 9 枚が全部つながる"],
};
export default meta;
