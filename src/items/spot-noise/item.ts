/* 斑点模様のスポットノイズ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spot-noise",
  cat: "shader-procedural",
  kind: "shader",
  order: 580,
  title: "斑点模様のスポットノイズ",
  aka: ["Spot Noise"],
  summary: "核の形をランダムに散らすと、核の形が模様の性格を決め、配置の乱雑さが自然なばらつきを与える。デモは陶器の花瓶と湯呑みに葉っぱ状の斑点を焼き付ける。",
  loop: 8,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "均一な釉薬の面", on: "核の形が散らばる斑点模様" },
  values: ["loop 8s", "核の格子 26 × 15", "欠け率 32%"],
};
export default meta;
