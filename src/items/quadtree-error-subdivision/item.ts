/* 四分木の適応的分割 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "quadtree-error-subdivision",
  cat: "procedural",
  kind: "shader",
  order: 2420,
  title: "四分木の適応的分割",
  aka: ["Quadtree Adaptive Subdivision"],
  summary: "変化の激しい所は細かく、平坦な所は粗いままの階層的な分割になる。デモでは必要な所だけ細かい分割として見せ、一様な細かさの格子との対比で原理が読めるようにする。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一様な細かさの格子", on: "必要な所だけ細かい分割" },
  values: ["loop 4s", "count 29 · freq 10", "cycles 4 / loop · amp 0.32", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
