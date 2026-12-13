/* 地面での高さ(遠い物ほど画面の上) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "relative-height-cue",
  cat: "depth",
  kind: "motion",
  order: 1040,
  title: "地面での高さ(遠い物ほど画面の上)",
  aka: ["Relative Height", "視野内の高さ"],
  summary: "同じ地面に立つ物は、遠いほど足元が画面の上へ寄り、地平線へ近づく。足元の位置と地平線までの距離だけで、大きさを見なくても前後が読める。",
  loop: 8,
  uses: ["diagram", "film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "足元の印なし", on: "足元と地平線を結ぶ" },
  values: ["人物 6 体 · 高さ 1.7", "間隔 2.0", "目の高さ 1.6", "地平線 z = −14"],
  related: ["horizon-line-placement", "ground-plane-grid", "scale-reference-object"],
};
export default meta;
