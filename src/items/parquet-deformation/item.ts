/* 少しずつ姿を変えるタイル床(パーケット変形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parquet-deformation",
  cat: "shader-procedural",
  kind: "shader",
  order: 330,
  title: "少しずつ姿を変えるタイル床(パーケット変形)",
  aka: ["Parquet Deformation"],
  summary: "敷き詰めた模様が場所ごとに少しずつ別の模様へ姿を変える変形。タイルの回転と色が波のように移り変わる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "一様な市松の敷き詰め", on: "場所ごとに姿を変える敷き詰め" },
  values: ["loop 5s", "タイル15x9", "変形の波が横切る"],
};
export default meta;
