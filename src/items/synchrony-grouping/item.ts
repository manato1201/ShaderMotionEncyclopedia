/* 同期発火による群化 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "synchrony-grouping",
  cat: "array",
  kind: "motion",
  order: 2140,
  title: "同期発火による群化",
  aka: ["Synchrony Grouping"],
  summary: "発火の時刻がそろうと、位置の近さよりも時刻の一致が群を決めるようになる。デモでは離れた要素が同時に光ることで一つの模様として浮かぶ様子として見せる。",
  loop: 5,
  uses: ["film", "product"],
  impressions: ["dreamy", "soft"],
  compare: { off: "近くの要素が群になる", on: "同時に光る要素が群になる" },
  values: ["loop 5s", "count 40 · freq 4", "cycles 2 / loop · amp 0.4", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
