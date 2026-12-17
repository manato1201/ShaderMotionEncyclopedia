/* 拡散律速凝集 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diffusion-limited-aggregation",
  cat: "procedural",
  kind: "shader",
  order: 2460,
  title: "拡散律速凝集",
  aka: ["Diffusion-Limited Aggregation"],
  summary: "枝先ほど粒子を捕らえやすく、入り組んだ樹枝状の塊になる。デモでは樹枝状に育つ凝集体として見せ、粒子の散らばりとの対比で原理が読めるようにする。",
  loop: 10,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "粒子の散らばり", on: "樹枝状に育つ凝集体" },
  values: ["loop 10s", "count 57 · freq 16", "cycles 4 / loop · amp 0.42", "#9d4edd → #4cc9f0 → #f8f9fa"],
};
export default meta;
