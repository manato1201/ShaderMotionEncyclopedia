/* 空白のシルエットで先に見せる出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "negative-space-first-reveal",
  cat: "motion-ui",
  kind: "motion",
  order: 270,
  title: "空白のシルエットで先に見せる出現",
  aka: ["Negative Space First Reveal"],
  summary: "空白の形からも主題の輪郭は読み取れるため、実体がなくても形の予感が成立する。デモは壁の人物形の穴から光が漏れ、輪郭のあとに実体が重なって現れる。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["tense", "bold"],
  compare: { off: "実体が直接現れる", on: "空白が先に形を示す" },
  values: ["loop 4s", "輪郭の先行 1.2 秒", "実体が重なって歩み出る"],
};
export default meta;
