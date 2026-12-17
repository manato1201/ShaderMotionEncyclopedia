/* 頂点クラスタリング簡略化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vertex-clustering-simplification",
  cat: "geometryproc",
  kind: "shader",
  order: 2060,
  title: "頂点クラスタリング簡略化",
  aka: ["Vertex Clustering"],
  summary: "空間を格子セルに分け、同じセルに入った頂点を代表点へまとめて面数を減らす。デモでは格子のセルごとに頂点が吸い寄せられて一つになる様子として見せる。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "密な頂点群", on: "セルごとに統合された頂点" },
  values: ["loop 4s", "count 51 · freq 8", "cycles 2 / loop · amp 0.43", "#9b5de5 → #f15bb5 → #fee440"],
};
export default meta;
