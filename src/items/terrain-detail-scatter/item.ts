/* 地形ディテールの自動配置(PCG) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "terrain-detail-scatter",
  cat: "shader-procedural",
  kind: "shader",
  order: 1040,
  title: "地形ディテールの自動配置(PCG)",
  aka: ["Detail Scatter", "PCG Scatter", "自動配置", "Foliage Scatter"],
  summary:
    "草の株・花・岩・茂みを、斜面・湿り気・道からの距離というルールで自動配置する。ランダムに撒くのではなく、マスクの積で置き場所を決めるのが PCG の基本。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "道の上にも岩と花が散らかる", on: "ルールで置き場所が決まる" },
  values: [
    "loop 6s",
    "草株 640 · 花 150 · 岩 80 · 茂み 36",
    "湿り気 moisture 0.55",
    "道の半幅 0.55m",
  ],
  related: ["spline-object-scatter", "landscape-grass-mask", "debris-scatter", "wind-sway"],
};
export default meta;
