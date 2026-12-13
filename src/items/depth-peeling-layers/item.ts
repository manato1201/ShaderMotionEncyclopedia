/* 層を剥がして前後を見せる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-peeling-layers",
  cat: "depth",
  kind: "motion",
  order: 1120,
  title: "層を剥がして前後を見せる",
  aka: ["Depth Peeling", "分解図の層"],
  summary: "重なった半透明の層を奥行き方向へ引き離すと、どの層が手前でどれが奥かが分解図のように読める。重なったままでは混ざる色も、剥がすと一枚ずつ確かめられる。",
  loop: 8,
  uses: ["diagram", "ui", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "重ねたまま", on: "層を引き離す" },
  values: ["層 5 枚", "間隔 0.12 → 0.97", "横ずれ ±0.7", "周期 8s で開閉"],
  related: ["atmospheric-haze-layers", "parallax-layers"],
};
export default meta;
