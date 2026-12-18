/* 前景の枠で奥行きを作る — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "foreground-frame-depth",
  cat: "motion-camera",
  kind: "motion",
  order: 90,
  title: "前景の枠で奥行きを作る",
  aka: ["Foreground Framing", "フレーム・イン・フレーム"],
  summary: "画面の手前に柱や門の枠を置くと、その内側の景色が一段奥にあることが分かる。カメラが少し動いたときのずれの差が、枠と主役の距離をそのまま見せる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["immersive", "bold"],
  compare: { off: "前景の枠なし", on: "手前に枠を置く" },
  values: ["枠 z = 2.6 · 主役 z = −2.5", "枠の柱 x = ±1.55", "カメラ横揺れ ±0.35", "距離の差 5.1"],
  related: ["parallax-layers", "blur-depth-cue"]
};
export default meta;
