/* RBFによる例示ベース変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rbf-example-based-deformation",
  cat: "deform",
  kind: "shader",
  order: 2070,
  title: "RBFによる例示ベース変形",
  aka: ["Example-Based Deformation"],
  summary: "用意した作例ポーズとその形状を放射基底関数で補間し、未知のポーズの形状を推定する。デモでは作例の姿勢の間を動くとき、形状が作例同士の滑らかな合成になる様子として見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "作例のない中間ポーズ", on: "作例から推定された形状" },
  values: ["loop 10s", "count 79 · freq 12", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
