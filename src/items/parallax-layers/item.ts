/* 層の視差(横移動) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parallax-layers",
  cat: "motion-ui",
  kind: "motion",
  order: 290,
  title: "層の視差(横移動)",
  aka: ["Parallax", "パララックス", "多層スクロール", "トラック"],
  summary: "カメラを横へ平行に動かすと、近い物ほど速く、遠い物ほどゆっくり流れる。画面の速さは距離に反比例するので、層の速さの差だけで奥行きが読める。2D の重ね絵では層ごとに dRef / d 倍で動かす。",
  loop: 8,
  uses: ["ui", "game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "すべて同じ速さ", on: "距離に反比例した速さ" },
  values: [
    "CAM X = 2.2 · cos(2πt / 8s)",
    "層の距離 2.8 / 7 / 13 / 27",
    "速さの倍率 ×2.50 / ×1.00 / ×0.54 / ×0.26",
    "factor = dRef / d",
    "FOV 38°",
  ],
  related: ["aerial-perspective", "contact-shadow-cue", "dolly-zoom", "crane-reveal"]
};
export default meta;
