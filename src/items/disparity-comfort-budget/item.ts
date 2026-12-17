/* 視差量の予算と快適域の設計 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "disparity-comfort-budget",
  cat: "depth",
  kind: "motion",
  order: 2020,
  title: "視差量の予算と快適域の設計",
  aka: ["Disparity Comfort Budget"],
  summary: "視差には融合できる範囲があり、それを越えると像が二重になって奥行きとして読めなくなる。手前と奥のどちらにどれだけ配るかが快適さを決める。デモでは快適域の帯の中に要素が配分された配置と、帯を越えた要素として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "視差が過大で二重に見える配置", on: "範囲内に配分された配置" },
  values: ["loop 5s", "count 54 · freq 6", "cycles 2 / loop · amp 0.195", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
