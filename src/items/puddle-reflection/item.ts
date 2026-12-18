/* 水たまりの反射 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "puddle-reflection",
  cat: "shader-weather",
  kind: "shader",
  order: 280,
  title: "水たまりの反射",
  aka: ["Puddle Reflection", "水たまり", "映り込み"],
  summary:
    "雨上がりの路面にできた水たまりが、ネオン看板や街灯の光を縦に伸ばして映す。fbm のしきい値で水たまりの形を作り、光源ごとの縦筋に雨の波紋の揺れを重ねると、濡れた夜の路地に見える。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "乾いたアスファルト", on: "ネオンを映す水たまり" },
  values: [
    "loop 6s",
    "wet 0.65 · しきい値 0.70→0.40",
    "ネオン 3 色の縦筋",
    "波紋 2 周期/loop · 雨 420 本",
  ],
  related: ["particle-rain", "planar-reflection", "water-ripple-rings"],
};
export default meta;
