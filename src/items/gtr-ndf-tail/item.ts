/* 一般化トローブリッジ・ライツ分布 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gtr-ndf-tail",
  cat: "lighting",
  kind: "shader",
  order: 2030,
  title: "一般化トローブリッジ・ライツ分布",
  aka: ["Generalized Trowbridge-Reitz (GTR)"],
  summary: "微小面分布の指数γと粗さαを組み合わせると、ハイライト中心の鋭さと裾の長さをある程度分けて設計できる。デモでは球の艶の尾の伸び方として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "裾の形が固定された艶", on: "裾の重さを選べる艶" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
