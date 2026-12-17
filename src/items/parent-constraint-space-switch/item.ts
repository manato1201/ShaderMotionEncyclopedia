/* 親子拘束と空間切替 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parent-constraint-space-switch",
  cat: "constraints",
  kind: "motion",
  order: 2100,
  title: "親子拘束と空間切替",
  aka: ["Parent Constraint Space Switching"],
  summary: "手に持った物が手から離れて机に置かれるように、追従先が替わってもその場に留まる。デモでは要素の組み立てと解体を追従先切替の模式として見せ、切替時の位置保持は考え方として示す。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "追従先を替えると位置が跳ぶ", on: "切替時もその場に留まる" },
  values: ["loop 10s", "count 75 · freq 12", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;
