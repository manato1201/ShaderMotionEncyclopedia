/* 表情は筋の単位の組み合わせ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "facial-action-units",
  cat: "body",
  kind: "motion",
  order: 2090,
  title: "表情は筋の単位の組み合わせ",
  aka: ["Facial Action Units"],
  summary: "眉を上げる、頬を持ち上げるなどの単位を重ねると表情が組み上がる。デモでは板上の点の模様の組み合わせとして、単位の重なりで印象が変わる模式を見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "表情が一つの形で決まる", on: "単位の組み合わせで表情が決まる" },
  values: ["loop 8s", "count 36 · freq 6", "cycles 1 / loop · amp 0.24", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
