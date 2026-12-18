/* 等高線の地形図（マーチングスクエア） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "marching-squares-contours",
  cat: "shader-procedural",
  kind: "shader",
  order: 290,
  title: "等高線の地形図（マーチングスクエア）",
  aka: ["Marching Squares"],
  summary: "滑らかな高さの場から、同じ高さを結ぶ等高線を引くと地形図の模様になる。線の間隔で斜面の急さが、閉じた輪で山や谷が読める。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "濃淡だけの地形", on: "等高線が引かれた地形図" },
  values: ["loop 5s", "等高線 9 本 · 間隔 0.18m", "地形 6.4×4.4m", "主曲線は 5 本ごと太く"],
};
export default meta;
