/* 地面の格子で距離を刻む — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ground-plane-grid",
  cat: "depth",
  kind: "motion",
  order: 1100,
  title: "地面の格子で距離を刻む",
  aka: ["Ground Plane Grid", "床のグリッド"],
  summary: "地面に等間隔の格子を引くと、奥ほど目が詰まって見える遠近の圧縮がそのまま距離の目盛りになる。物の足元が何マス目にあるかで位置が測れる。",
  loop: 8,
  uses: ["diagram", "game", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "無地の床", on: "地面に格子を引く" },
  values: ["格子 縦線 1.0・横線 2.0 間隔", "縦線 7 本 · 横線 9 本", "奥行き z 2 → −14", "箱 5 個 · z 0 → −12"],
  related: ["vanishing-point-guide", "relative-height-cue", "horizon-line-placement"],
};
export default meta;
