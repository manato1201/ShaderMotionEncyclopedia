/* 網点・ディザ(Bayer 行列) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ordered-dither",
  cat: "shader-post",
  kind: "shader",
  order: 350,
  title: "網点・ディザ(Bayer 行列)",
  aka: ["Ordered Dithering", "Bayer Dither", "2 値化", "印刷風"],
  summary: "描いた絵の明るさを、4×4 の升目ごとに少しずつ違うしきい値(Bayer 行列)と比べて白か黒にする。白と黒の 2 色だけでも、離れて見ると中間の明るさが規則正しい点の密度で表れ、印刷や古い画面のような絵になる。",
  loop: 8,
  uses: ["ui", "film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "なめらかな階調", on: "4×4 の Bayer で 2 値" },
  values: ["4×4 Bayer · しきい値 (B + 0.5) / 16", "cell 2 px · 絵 240 × 150", "levels 2", "露出 1.4"],
  related: ["edge-outline", "radial-blur", "truchet-tiles"]
};
export default meta;
