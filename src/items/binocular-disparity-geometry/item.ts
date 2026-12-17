/* 両眼視差の幾何(基線と収束) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "binocular-disparity-geometry",
  cat: "depth",
  kind: "motion",
  order: 2010,
  title: "両眼視差の幾何(基線と収束)",
  aka: ["Binocular Disparity Geometry"],
  summary: "両眼の間隔があるため、同じ点でも左右の目では異なる位置に映る。注視点を境にずれの向きが反転し、その符号と大きさが前後と距離を伝える。デモでは左右二つの視点から見た点のずれと、注視点での符号の反転として見せる。",
  loop: 4,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "単眼の平らな配置", on: "両眼のずれで前後が決まる配置" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.15", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
