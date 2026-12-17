/* 多重散乱のエネルギー補償 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kulla-conty-multiscatter",
  cat: "lighting",
  kind: "shader",
  order: 2170,
  title: "多重散乱のエネルギー補償",
  aka: ["Kulla-Conty Multiscatter Compensation"],
  summary: "粗い面では光が微小面の間を何度も跳ねるため、単一散乱だけでは暗くなりすぎる。補償項で失われた分を戻す。デモでは粗い球の明るさの回復として見せる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "粗いほど沈む金属", on: "明るさの保たれた粗い金属" },
  values: ["loop 6s", "count 24 · freq 6", "cycles 2 / loop · amp 0.35", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
