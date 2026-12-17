/* 黒体軌跡とホワイトバランス — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "planckian-white-balance",
  cat: "colorscience",
  kind: "shader",
  order: 2100,
  title: "黒体軌跡とホワイトバランス",
  aka: ["Planckian Locus / White Balance"],
  summary: "色温度の指定で白の基準を移し、撮影や表示の色被りを打ち消す。デモでは曲線に並ぶ粒として、黒体軌跡に沿う白の変化をなぞらえる。",
  loop: 10,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "色被りが残る", on: "白が中立に戻る" },
  values: ["loop 10s", "count 75 · freq 16", "cycles 2 / loop · amp 0.18", "#264653 → #2a9d8f → #e9c46a"],
};
export default meta;
