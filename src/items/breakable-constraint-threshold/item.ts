/* 破断拘束の閾値 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "breakable-constraint-threshold",
  cat: "physics",
  kind: "motion",
  order: 2280,
  title: "破断拘束の閾値",
  aka: ["Breakable Constraints"],
  summary: "荷重の集中した拘束が閾値を超えて外れるため、壊れ方が荷重の分布を反映したものになる。デモでは力の集中した場所からつながりが切れていく様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "壊れずに耐え続ける", on: "閾値を超えて切れる" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
