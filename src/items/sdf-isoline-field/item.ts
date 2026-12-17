/* 符号付き距離場と等高線 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sdf-isoline-field",
  cat: "sdf",
  kind: "shader",
  order: 2010,
  title: "符号付き距離場と等高線",
  aka: ["Signed Distance Field Isolines"],
  summary: "内側は負、外側は正で、等間隔の等高線が距離の目盛りになる。デモでは形の周りの等高線と符号の色分けを模式的に見せる。",
  loop: 4,
  uses: ["diagram", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "輪郭だけを描く", on: "距離の場全体を色と線で示す" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.18", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;
