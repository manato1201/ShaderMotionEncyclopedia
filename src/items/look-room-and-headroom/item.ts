/* 視線の先と頭上に余白を残す — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "look-room-and-headroom",
  cat: "motion-camera",
  kind: "motion",
  order: 180,
  title: "視線の先と頭上に余白を残す",
  aka: ["Look Room and Headroom"],
  summary: "人物が向いた側に空間があると自然に見え、向いた側が壁に近いと窮屈に見える。頭上の余白は頭の大きさの半分ほどが目安になる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "向いた側の余白が狭い", on: "視線の先に窓と空間が開ける" },
  values: ["loop 8s", "look room 約62%(目安)", "headroom 約12%(目安)"],
};
export default meta;
