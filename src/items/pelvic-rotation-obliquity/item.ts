/* 骨盤の回旋と傾き — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pelvic-rotation-obliquity",
  cat: "body",
  kind: "motion",
  order: 2060,
  title: "骨盤の回旋と傾き",
  aka: ["Pelvic Rotation and Obliquity"],
  summary: "骨盤の小さな回旋が歩幅を稼ぎ、傾きが重心移動を助ける。デモでは関節の連なりの揺れを、骨盤の回旋と傾きの模式として見せる。",
  loop: 4,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "骨盤が固定されて歩く", on: "骨盤が回旋し傾きながら進む" },
  values: ["loop 4s", "count 48 · freq 13", "cycles 2 / loop · amp 0.48", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
