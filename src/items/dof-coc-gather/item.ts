/* 被写界深度の錯乱円ギャザー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "dof-coc-gather",
  cat: "screen",
  kind: "shader",
  order: 2010,
  title: "被写界深度の錯乱円ギャザー",
  aka: ["Depth of Field: CoC Gather"],
  summary: "焦点面から離れた点ほど大きな円に広がるので、深度に応じた半径で周囲の色を集める。デモでは同心円の広がりが深度で変わる板として、集める範囲の変化を見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "全てにピントが合っている", on: "深度に応じてぼけの半径が変わる" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
