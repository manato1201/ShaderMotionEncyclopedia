/* 氷晶の22度ハロ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ice-crystal-halo-22",
  cat: "optics",
  kind: "shader",
  order: 2170,
  title: "氷晶の22度ハロ",
  aka: ["22-Degree Halo"],
  summary: "巻雲の氷晶はプリズムとして働き、最小偏角の方向に光が集まって太陽の周りに環を作る。デモでは光源の周りに色づいた環として見せる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "環のない空", on: "光源を囲む環" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
