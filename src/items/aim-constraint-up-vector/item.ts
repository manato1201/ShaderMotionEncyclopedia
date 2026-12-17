/* エイム拘束とアップベクター — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aim-constraint-up-vector",
  cat: "constraints",
  kind: "motion",
  order: 2090,
  title: "エイム拘束とアップベクター",
  aka: ["Aim Constraint"],
  summary: "目や砲塔が目標を向き続け、上方向の指定で裏返りを防ぐ。デモでは周回する要素の向きの変化を、目標への追従の模式として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "向きを手で合わせ続ける", on: "目標へ向きが自動追従" },
  values: ["loop 8s", "count 68 · freq 11", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
