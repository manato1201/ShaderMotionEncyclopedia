/* 微分成長(辺の分割と反発) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "differential-growth",
  cat: "procedural",
  kind: "shader",
  order: 2440,
  title: "微分成長(辺の分割と反発)",
  aka: ["Differential Growth"],
  summary: "線が伸びては折れ、脳の皺や珊瑚のような密集した形になる。デモでは折れ曲がって密集する曲線として見せ、単純な閉曲線との対比で原理が読めるようにする。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "単純な閉曲線", on: "折れ曲がって密集する曲線" },
  values: ["loop 6s", "count 43 · freq 6", "cycles 2 / loop · amp 0.6", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
