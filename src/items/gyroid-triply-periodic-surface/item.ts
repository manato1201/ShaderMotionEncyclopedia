/* ジャイロイド格子(周期構造のブロック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gyroid-triply-periodic-surface",
  cat: "shader-procedural",
  kind: "shader",
  order: 200,
  title: "ジャイロイド格子(周期構造のブロック)",
  aka: ["Gyroid / TPMS"],
  summary: "二つの領域が互いに絡み合いながら周期的に続く構造。3Dプリントの軽量格子や、SF的な多孔質の質感として使われる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "中身の詰まった塊", on: "穴の続く格子ブロック" },
  values: ["loop 10s", "1辺3周期", "台座で1周"],
};
export default meta;
