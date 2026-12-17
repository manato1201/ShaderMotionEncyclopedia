/* ブルーノイズ(ボイド・アンド・クラスター法) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blue-noise-void-cluster",
  cat: "procedural",
  kind: "shader",
  order: 2050,
  title: "ブルーノイズ(ボイド・アンド・クラスター法)",
  aka: ["Blue Noise / Void-and-Cluster"],
  summary: "点同士が適度に離れ、大きな偏りも規則的な格子もない分布が得られる。デモでは均等に離れた点の散らばりとして見せ、偏りのある点の散らばりとの対比で原理が読めるようにする。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "偏りのある点の散らばり", on: "均等に離れた点の散らばり" },
  values: ["loop 10s", "count 44 · freq 9", "cycles 1 / loop · amp 0.25", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
