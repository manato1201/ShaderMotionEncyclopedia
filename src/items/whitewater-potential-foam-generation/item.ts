/* ホワイトウォーター潜在量による泡生成 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "whitewater-potential-foam-generation",
  cat: "flow",
  kind: "shader",
  order: 2260,
  title: "ホワイトウォーター潜在量による泡生成",
  aka: ["Whitewater Potential"],
  summary: "ホワイトウォーター生成は捕捉空気や波頭の条件と運動エネルギーなどの潜在量に応じて発生量を決め、飛沫・泡立ち・泡の粒子をその近傍に散らして生む。デモでは砕ける波頭だけに白い粒が生まれる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "一様に泡が出る", on: "砕ける場所だけに泡が生まれる" },
  values: ["loop 4s", "count 102 · freq 8", "cycles 2 / loop · amp 0.495", "#2b2d42 → #8d99ae → #edf2f4"],
};
export default meta;
