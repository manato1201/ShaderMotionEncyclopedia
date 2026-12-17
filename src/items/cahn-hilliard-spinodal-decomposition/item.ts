/* スピノーダル分解(カーン・ヒリアード方程式) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cahn-hilliard-spinodal-decomposition",
  cat: "procedural",
  kind: "shader",
  order: 2500,
  title: "スピノーダル分解(カーン・ヒリアード方程式)",
  aka: ["Cahn-Hilliard / Spinodal Decomposition"],
  summary: "細かいまだら模様が時間とともに粗くなり、入り組んだ二相構造になる。デモでは粗大化する二相の模様として見せ、均一な混合状態との対比で原理が読めるようにする。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "均一な混合状態", on: "粗大化する二相の模様" },
  values: ["loop 8s", "count 85 · freq 8", "cycles 4 / loop · amp 0.52", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
