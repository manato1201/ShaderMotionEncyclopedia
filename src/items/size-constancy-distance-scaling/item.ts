/* 大きさの恒常性(網膜像と距離の掛け算) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "size-constancy-distance-scaling",
  cat: "depth",
  kind: "motion",
  order: 2130,
  title: "大きさの恒常性(網膜像と距離の掛け算)",
  aka: ["Size Constancy"],
  summary: "同じ実物でも距離で網膜像は変わるが、人は距離の推定で補正してほぼ同じ大きさに感じる。距離の手がかりを奪うと補正が崩れ、見かけの大きさが像に引きずられる。デモでは距離の手がかりがある配置と、奪われた配置での見かけの大きさとして見せる。",
  loop: 6,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "像の大きさに引きずられる知覚", on: "距離で補正される知覚" },
  values: ["loop 6s", "count 30 · freq 11", "cycles 1 / loop · amp 0.24", "#606c38 → #dda15e → #283618"],
};
export default meta;
