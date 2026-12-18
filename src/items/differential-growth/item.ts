/* 珊瑚・脳皺の成長模様(微分成長) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "differential-growth",
  cat: "shader-procedural",
  kind: "shader",
  order: 90,
  title: "珊瑚・脳皺の成長模様(微分成長)",
  aka: ["Differential Growth"],
  summary: "本来は線が伸びて折れ畳まれ、近くの線同士の反発で隙間を保つと珊瑚や脳の皺のような形になる。デモは反発を解かず、あらかじめ作った折れ畳み形へ輪を補間して海底の珊瑚の成長として見せる。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "単純な輪のまま", on: "折れ畳まれて密集する珊瑚" },
  values: ["loop 6s", "ポリプ 260 個", "折れ畳み形への補間（近似）", "輪の長さが伸びる"],
};
export default meta;
