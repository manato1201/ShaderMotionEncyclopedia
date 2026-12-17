/* 双方向経路追跡 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bidirectional-path-tracing",
  cat: "lighting",
  kind: "shader",
  order: 2860,
  title: "双方向経路追跡",
  aka: ["Bidirectional Path Tracing"],
  summary: "集光のように視点側から探しにくい経路も、光源側の経路と接続すれば拾えるようになる。デモでは両側から伸びた線が途中でつながる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "視点側だけの経路", on: "両側からつなぐ経路" },
  values: ["loop 4s", "count 54 · freq 15", "cycles 4 / loop · amp 0.47", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;
