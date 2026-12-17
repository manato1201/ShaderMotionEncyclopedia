/* 逆距離重み付け(近い標本ほど強く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "inverse-distance-weighting",
  cat: "interpolation",
  kind: "motion",
  order: 2280,
  title: "逆距離重み付け(近い標本ほど強く)",
  aka: ["Inverse Distance Weighting"],
  summary: "散らばった標本から値を推定する際、近い標本ほど強く効かせると滑らかな場が得られる。デモでは標本点の周りに色の山がにじむ板として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "標本ごとに区画が分かれる", on: "標本の周りに色がにじむ" },
  values: ["loop 6s", "count 59 · freq 6", "cycles 4 / loop · amp 0.39", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
