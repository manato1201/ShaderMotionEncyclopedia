/* メタメリズム(条件等色) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "metamerism-illuminant",
  cat: "colorscience",
  kind: "shader",
  order: 2240,
  title: "メタメリズム(条件等色)",
  aka: ["Metamerism"],
  summary: "RGB値の一致は分光の一致を保証しない。デモでは縞模様の板として、照明の切り替えで色票が合ったりずれたりする考え方をなぞらえる。",
  loop: 8,
  uses: ["game", "ui"],
  impressions: ["soft", "dreamy"],
  compare: { off: "一つの照明で一致して安心する", on: "照明を替えると色がずれる" },
  values: ["loop 8s", "count 77 · freq 16", "cycles 4 / loop · amp 0.405", "#14213d → #fca311 → #e5e5e5"],
};
export default meta;
