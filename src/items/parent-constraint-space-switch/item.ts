/* 持ち物の追従先切替(手から机へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parent-constraint-space-switch",
  cat: "motion-blend",
  kind: "motion",
  order: 240,
  title: "持ち物の追従先切替(手から机へ)",
  aka: ["Parent Constraint", "空間切替"],
  summary: "手に持った物が手から離れて机に置かれるように、追従先が替わってもその場に留まるのが親子拘束の切替である。マグカップを掴んで運び、向かいの机へ置く動作をカップの残像付きで見せ、onでは切替の瞬間もカップが跳ばず、offでは追従先の原点へ跳んでしまう。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["bold", "explanatory"],
  compare: { off: "切替の瞬間にカップが跳ぶ", on: "切替時もその場に留まる" },
  values: ["loop 10s", "追従先 手⇔机", "1ループで掴む・置くを2往復（切替4回）", "カップの残像 4つ"],
};
export default meta;
