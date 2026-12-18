/* 色温度とホワイトバランス補正 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "planckian-white-balance",
  cat: "shader-post",
  kind: "shader",
  order: 370,
  title: "色温度とホワイトバランス補正",
  aka: ["Planckian Locus / White Balance"],
  summary: "照明の色温度に合わせて白の基準を移すと、撮影や表示の色被りを打ち消せる。デモは食卓の照明が電球色から昼光へ移る中で、白いマグが白に戻る様子を見せる。",
  loop: 10,
  uses: ["ui", "product"],
  impressions: ["bold", "brisk"],
  compare: { off: "色被りが残る", on: "補正して白が中立に戻る" },
  values: ["loop 10s", "2700〜6500 K", "補正ゲインは光の色の逆数"],
};
export default meta;
