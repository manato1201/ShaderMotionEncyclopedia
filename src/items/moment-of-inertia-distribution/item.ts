/* 慣性モーメントと質量の分布 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "moment-of-inertia-distribution",
  cat: "body",
  kind: "motion",
  order: 2240,
  title: "慣性モーメントと質量の分布",
  aka: ["Moment of Inertia"],
  summary: "同じ重さでも、軸から遠くに質量があるほど回しにくい。デモでは回転体を回転運動の模式として見せ、質量を軸へ寄せると速くなる関係は考え方として示す。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "質量だけで回転のしにくさが決まる", on: "質量を寄せると回転が速くなる" },
  values: ["loop 8s", "count 32 · freq 10", "cycles 4 / loop · amp 0.3", "#a5d6a7 → #2e7d32 → #fff59d"],
};
export default meta;
