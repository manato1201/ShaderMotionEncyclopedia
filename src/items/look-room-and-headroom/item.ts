/* 視線の先と頭上に余白を残す — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "look-room-and-headroom",
  cat: "camera",
  kind: "motion",
  order: 2040,
  title: "視線の先と頭上に余白を残す",
  aka: ["Look Room and Headroom"],
  summary: "人は視線の先に空間があると自然に感じ、向いた側が壁に近いと窮屈に見える。デモでは板上の縞の流れを方向の模式として見せ、余白配分そのものは構図の考え方として示す。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "向いた側の余白が狭い", on: "視線の先に空間が開ける" },
  values: ["loop 8s", "count 32 · freq 9", "cycles 4 / loop · amp 0.36", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
