/* 波動関数崩壊(制約伝播による生成) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wave-function-collapse",
  cat: "procedural",
  kind: "shader",
  order: 2330,
  title: "波動関数崩壊(制約伝播による生成)",
  aka: ["Wave Function Collapse"],
  summary: "局所的な規則だけから、大域的に矛盾のない模様が組み上がる。デモでは制約を満たすタイル配置として見せ、矛盾のあるタイル配置との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "矛盾のあるタイル配置", on: "制約を満たすタイル配置" },
  values: ["loop 5s", "count 46 · freq 7", "cycles 3 / loop · amp 0.21", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;
