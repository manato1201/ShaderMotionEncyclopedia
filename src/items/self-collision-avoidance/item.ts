/* 自己衝突の回避 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "self-collision-avoidance",
  cat: "constraints",
  kind: "motion",
  order: 2210,
  title: "自己衝突の回避",
  aka: ["Self Collision Avoidance"],
  summary: "腕を体に寄せても表面同士が押し合うことで、肉の厚みがあるように見える。デモでは群れの配置を自己衝突回避の模式として見せ、近づいた部位の押し戻しは考え方として示す。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["bold", "explanatory"],
  compare: { off: "体同士がめり込む", on: "近づくと押し戻される" },
  values: ["loop 5s", "count 15 · freq 12", "cycles 2 / loop · amp 0.43", "#334155 → #94a3b8 → #22d3ee"],
};
export default meta;
