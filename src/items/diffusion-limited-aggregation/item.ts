/* 樹枝状に育つ霜の結晶 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diffusion-limited-aggregation",
  cat: "shader-procedural",
  kind: "shader",
  order: 100,
  title: "樹枝状に育つ霜の結晶",
  aka: ["Diffusion-Limited Aggregation"],
  summary: "漂う粒子が枝先に付いて固まる過程を繰り返すと、窓ガラスの霜や珊瑚のような入り組んだ樹枝状の模様が育つ。枝先ほど粒子を捕らえやすいのが形の決め手。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "粒子が散らばったまま付着しない", on: "枝先に付いて樹枝状に育つ" },
  values: ["loop 10s", "粒子 850", "格子 110×72"],
};
export default meta;
