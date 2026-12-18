/* 岩肌の凹凸(ノイズ変位) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-noise-displacement",
  cat: "shader-surface",
  kind: "shader",
  order: 320,
  title: "岩肌の凹凸(ノイズ変位)",
  aka: ["SDF Noise Displacement"],
  summary: "滑らかな球の表面を多重のノイズで押し引きすると、角の立った岩肌になり、凹みは暗く、上向きの面には苔が付く形まで決まる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["bold", "immersive"],
  compare: { off: "変位なしの滑らかな球", on: "ノイズで凹凸の付いた岩肌" },
  values: ["loop 8s", "変位 最大約0.36", "ノイズ 4オクターブ"],
};
export default meta;
