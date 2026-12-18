/* 面ごとに分解 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "face-explode",
  cat: "shader-vfx",
  kind: "shader",
  order: 90,
  title: "面ごとに分解",
  aka: ["Face Explode", "面の分解", "分解図"],
  summary: "多面体の各面を、その面の法線の向きへ同じ距離だけずらす。面同士が離れて隙間が開き、中身が見える分解図のような絵になる。ずらす量を時間で増減させると、分解と組み立てを繰り返せる。",
  loop: 6,
  uses: ["diagram", "product", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一体のまま", on: "各面が法線方向へ離れる" },
  values: ["ずらす距離 0.30", "面 320 (detail 2)", "progress 0 → 1 → 0 / 6s", "球 r 0.58"],
  related: ["shatter-burst", "inflate-pulse", "shape-morph"]
};
export default meta;
