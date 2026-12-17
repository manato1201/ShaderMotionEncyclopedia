/* 逐次インパルス反復 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sequential-impulse-pgs",
  cat: "physics",
  kind: "motion",
  order: 2150,
  title: "逐次インパルス反復",
  aka: ["Sequential Impulse"],
  summary: "一度では解けない積み重なりも、接触を順に直す周回を重ねると静止に近づく。デモでは周回ごとに揺れが小さくなっていく様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "一回の修正で済ませる", on: "周回して釣り合いに近づく" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
