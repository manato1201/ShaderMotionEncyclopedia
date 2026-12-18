/* セルオートマトン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "cellular-automata",
  cat: "shader-procedural",
  kind: "shader",
  order: 50,
  title: "セルオートマトン",
  aka: ["Cellular Automaton", "ライフゲーム", "Game of Life"],
  summary: "格子のセルが近傍の生存数だけで生死を決めるセルオートマトン。生存は近傍2か3で続き、死んだセルは近傍3で生まれるという単純な規則から、滑空するグライダーや振動する模様が生まれる。",
  loop: 6,
  uses: ["game", "diagram", "ui"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "初期配置で止まったセル", on: "規則で世代交代するセル" },
  values: ["loop 6s · 24世代", "格子 48×32", "規則 B3/S23", "グライダー・宇宙船・パルサー"],
  related: ["voronoi-cells", "l-system-string-rewriting"],
};
export default meta;
