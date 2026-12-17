/* 布の伸縮拘束と曲げ拘束 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloth-bending-vs-stretch-constraints",
  cat: "physics",
  kind: "motion",
  order: 2250,
  title: "布の伸縮拘束と曲げ拘束",
  aka: ["Cloth Bending Constraints"],
  summary: "曲げ拘束があると布はなめらかに垂れ、ないと折れ目が鋭く潰れてくしゃっとした振る舞いになる。デモでは曲げ拘束の有無で垂れ方が変わる様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "鋭く折れる布", on: "なめらかに垂れる布" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
