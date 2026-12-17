/* 絞りで被写界深度を変える — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-of-field-aperture",
  cat: "camera",
  kind: "motion",
  order: 2200,
  title: "絞りで被写界深度を変える",
  aka: ["Depth of Field and Aperture"],
  summary: "背景をぼかすか全体を鮮明にするかは、絞りの選択で決まる。デモでは棒の高さの波を奥行き方向の合焦範囲になぞらえた模式として見せる。",
  loop: 4,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "合焦範囲が固定されている", on: "絞りで合焦範囲が広狭する" },
  values: ["loop 4s", "count 12 · freq 4", "cycles 1 / loop · amp 0.54", "#b388ff → #651fff → #84ffff"],
};
export default meta;
