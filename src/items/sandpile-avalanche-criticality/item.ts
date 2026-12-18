/* 砂山模型(雪崩の臨界) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sandpile-avalanche-criticality",
  cat: "shader-procedural",
  kind: "shader",
  order: 440,
  title: "砂山模型(雪崩の臨界)",
  aka: ["Abelian Sandpile"],
  summary: "一粒の追加が時に大きな雪崩を引き起こし、模様にフラクタルな構造が現れる。デモでは雪崩で形作られる模様として見せ、積もっただけの砂との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "積もっただけの砂", on: "雪崩で形作られる模様" },
  values: ["loop 10s", "count 92 · freq 13", "cycles 1 / loop · amp 0.43", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
