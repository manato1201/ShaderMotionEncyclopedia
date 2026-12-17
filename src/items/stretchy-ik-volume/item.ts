/* 伸縮IKと体積の保持 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stretchy-ik-volume",
  cat: "constraints",
  kind: "motion",
  order: 2130,
  title: "伸縮IKと体積の保持",
  aka: ["Stretchy IK"],
  summary: "腕が届かない距離でも、少し伸びることで掴む動作が成立し、アニメーションらしい誇張になる。デモでは連なりの動きを伸長の模式として見せ、細らせて体積感を保つ条件は考え方として示す。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "届かずに先端が止まる", on: "伸びて届き、細さで体積を保つ" },
  values: ["loop 6s", "count 24 · freq 3", "cycles 1 / loop · amp 0.38", "#be123c → #fda4af → #a3e635"],
};
export default meta;
