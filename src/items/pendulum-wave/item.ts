/* 振り子の波(周期を少しずつずらす) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pendulum-wave",
  cat: "array",
  kind: "motion",
  order: 1,
  title: "振り子の波(周期を少しずつずらす)",
  aka: ["Pendulum Wave", "周期のずれで生まれる模様"],
  summary: "同じ形の振り子を並べ、1 本ごとに周期をわずかに変える。最初はそろって振れ、時間とともに波・二列・ばらばらと模様が移り変わり、決めた秒数でまた全部がそろう。並べた物に時間差を付ける基本の考え方。",
  loop: 12,
  uses: ["ui", "film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "長さをそろえる", on: "周期を少しずつずらす" },
  values: ["12 本 · 12s でそろう", "f = (14 + i) / 12s", "L = 1.6 · (14 / (14 + i))²", "振れ幅 22°"],
  related: ["radial-ripple", "lissajous-swarm", "phyllotaxis-growth", "dolly-zoom"],
};
export default meta;
