/* 風船のつまみ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "balloon-pinch",
  cat: "deform",
  kind: "shader",
  order: 1120,
  title: "風船のつまみ",
  aka: ["Balloon Pinch", "ピンチ", "つまむ"],
  summary: "風船の下側を一点へつまむように、極の近くほど断面を細く絞り、上へ引き上げる変形。縞模様がつまんだ点へ集まるので、柔らかい膜が引かれている感じが伝わる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["soft", "brisk"],
  compare: { off: "全体が一様に縮む", on: "下側が一点へつままれる" },
  values: ["絞り = 1 − 0.78a · w²(w は下側の重み)", "つまんだ点は最大 0.38 上がる", "a は 6s で 0→1→0", "球 半径 0.85 · 縦 1.08 倍"],
  related: ["jelly-wobble", "breathing-scale", "magnet-attract-vertex"],
};
export default meta;
