/* 遮蔽縁での背景の増減 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "accretion-deletion-occlusion",
  cat: "depth",
  kind: "motion",
  order: 2080,
  title: "遮蔽縁での背景の増減",
  aka: ["Accretion and Deletion at Occlusion Edges"],
  summary: "遮蔽物の縁では背景が少しずつ現れ、反対側では消えていく。この増減の向きから、どちらが手前かが一意に決まる。デモでは縁の一方で背景が現れ、他方で消えていく動きとして見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "静止した重なり", on: "増減で前後が決まる縁" },
  values: ["loop 6s", "count 36 · freq 10", "cycles 4 / loop · amp 0.465", "#06d6a0 → #118ab2 → #073b4c"],
};
export default meta;
