/* 迷路模様(マスごとに通路を選ぶ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "maze-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 300,
  title: "迷路模様(マスごとに通路を選ぶ)",
  aka: ["Maze Pattern", "迷路"],
  summary: "マスごとにハッシュで縦か横の通路を選び、つなげると迷路のような回路模様になる。乱数の選び方だけで、格子が構造を持って見える。",
  loop: 8,
  uses: ["game", "ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全部横の通路", on: "マスごとに縦横を選ぶ" },
  values: ["通路半幅 約 0.34", "選択はマスのハッシュ", "scale 3.6", "8s ループ"],
  related: ["brick-pattern", "truchet-tiles", "grid-lines-pattern"]
};
export default meta;
