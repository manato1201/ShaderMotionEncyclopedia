/* 格子の線(端からの距離で引く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "grid-lines-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 190,
  title: "格子の線(端からの距離で引く)",
  aka: ["Grid Lines", "グリッド", "方眼"],
  summary: "マスの端からの距離が小さい所だけを光らせると、方眼の線が引ける。線の太さは距離のしきい値 1 つで決まり、座標の物差しとして使える。",
  loop: 8,
  uses: ["diagram", "ui", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "交点だけ光らせる", on: "格子の線を引く" },
  values: ["線半幅 0.05", "scale 3.4", "5 マスごとに明るい帯", "8s ループ"],
  related: ["checker-pattern", "brick-pattern", "halftone-dots-pattern"]
};
export default meta;
