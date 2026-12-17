/* 位相折り畳み(周期で切って重ねる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-folding-average",
  cat: "interpolation",
  kind: "motion",
  order: 2390,
  title: "位相折り畳み(周期で切って重ねる)",
  aka: ["Phase Folding"],
  summary: "周期で折り畳んで重ねると、周期に同期した成分が強まり、無関係な揺れが平均で弱まる。デモでは重ねるほど一つの形が浮かぶ点の並びとして見せる。",
  loop: 10,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "一周期だけでは形が読めない", on: "重ねて平均像が浮かぶ" },
  values: ["loop 10s", "count 79 · freq 4", "cycles 2 / loop · amp 0.25", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
