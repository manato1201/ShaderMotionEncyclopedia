/* 静止立位でも揺れ続ける重心 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quiet-stance-postural-sway",
  cat: "body",
  kind: "motion",
  order: 2160,
  title: "静止立位でも揺れ続ける重心",
  aka: ["Postural Sway"],
  summary: "止まって立つことは、揺れを消すことではなく小さく保つことである。デモでは中心の核と周囲の点の動きを、重心の微小な動揺になぞらえた模式として見せる。",
  loop: 4,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "重心が完全に静止する", on: "重心が小さく揺れ続ける" },
  values: ["loop 4s", "count 48 · freq 7", "cycles 4 / loop · amp 0.24", "#a5d6a7 → #2e7d32 → #fff59d"],
};
export default meta;
