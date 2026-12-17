/* 意味の階層順の出現(土台から装飾へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "semantic-hierarchy-reveal-order",
  cat: "reveal",
  kind: "shader",
  order: 2120,
  title: "意味の階層順の出現(土台から装飾へ)",
  aka: ["Semantic Hierarchy Reveal Order"],
  summary: "先に土台が見えると全体の置き場所が分かり、主部で主題が定まり、装飾で仕上がりが伝わる。理解に必要な順序と出現の順序が一致すると、途中でも意味が掴める。デモでは土台、主部、装飾の順に積み上がる構築物として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["soft", "calm"],
  compare: { off: "全階層が同時に見える構築物", on: "役割の順に現れる構築物" },
  values: ["loop 5s", "count 42 · freq 8", "cycles 4 / loop · amp 0.195", "#7209b7 → #4cc9f0 → #f72585"],
};
export default meta;
