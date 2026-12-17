/* 三次元ノイズの断面アニメーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-noise-3d-slice",
  cat: "procedural",
  kind: "shader",
  order: 2290,
  title: "三次元ノイズの断面アニメーション",
  aka: ["Temporal Noise via 3D Slice"],
  summary: "模様が沸き立つように現れては消え、時間方向にも滑らかにつながる。デモでは連続的に変形する模様として見せ、不連続に切り替わる模様との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "不連続に切り替わる模様", on: "連続的に変形する模様" },
  values: ["loop 8s", "count 52 · freq 3", "cycles 1 / loop · amp 0.39", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
