/* モチーフの繰り返し模様（壁紙・タイル） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "domain-repetition-modulo",
  cat: "shader-procedural",
  kind: "shader",
  order: 110,
  title: "モチーフの繰り返し模様（壁紙・タイル）",
  aka: ["Domain Repetition"],
  summary: "一つの花の図柄を剰余で複製すると、壁一面の繰り返し模様になる。図柄一つを描くだけで、壁紙やタイル、布の柄が無限に広がる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "図柄が一つだけ", on: "壁一面に繰り返す模様" },
  values: ["図柄 1 つ → 8×5 回繰り返し", "模様は横へ 1 周期分流れる", "継ぎ目なし"],
};
export default meta;
