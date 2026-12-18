/* トゥーン水 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "toon-water",
  cat: "shader-weather",
  kind: "shader",
  order: 1360,
  title: "トゥーン水",
  aka: ["Toon Water", "アニメの水", "段階のある水面"],
  summary: "水面の色を深さと波の明るさで段階に分け、岩や杭の周りに白い泡の輪を描く。滑らかなグラデーションではなく、色の帯と泡の輪で水らしく見せるアニメ調の水。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["brisk", "soft", "dreamy"],
  compare: { off: "滑らかな色の水面", on: "段階の色と泡の輪" },
  values: ["色 4 段階", "泡の輪は距離の帯", "波 2 方向の正弦+ノイズ", "amount 1.0"],
  related: ["toon-ramp", "water-caustics", "gerstner-wave-displacement", "whitewater-potential-foam-generation"],
};
export default meta;
