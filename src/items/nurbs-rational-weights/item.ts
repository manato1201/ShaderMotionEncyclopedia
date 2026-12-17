/* NURBS(重みによる有理曲線) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "nurbs-rational-weights",
  cat: "interpolation",
  kind: "motion",
  order: 2120,
  title: "NURBS(重みによる有理曲線)",
  aka: ["NURBS Rational Weights"],
  summary: "制御点ごとの重みを分母にも入れる有理補間により、重みと節点を適切に選べば円や楕円を正確に表せる。デモでは重みの強い側へ吸い寄せられる輪の軌跡として見せる。",
  loop: 5,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "重みなしで寄せ具合が固定", on: "重みで制御点へ寄る" },
  values: ["loop 5s", "count 20 · freq 10", "cycles 4 / loop · amp 0.35", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
