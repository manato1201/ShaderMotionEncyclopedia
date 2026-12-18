/* ホワイトノイズ(砂嵐画面) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "white-noise-flat-spectrum",
  cat: "shader-post",
  kind: "shader",
  order: 510,
  title: "ホワイトノイズ(砂嵐画面)",
  aka: ["White Noise"],
  summary: "隣の画素と無相関なため最もざらつきが強く、テレビの砂嵐やフィルムの粒状感になる。ぼかすと急速に平均へ寄るのも特徴で、ディザやグレインの素になる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "滑らかな放送画面", on: "砂嵐のホワイトノイズ" },
  values: ["loop 6s", "ノイズ 220×165", "12 フレーム"],
};
export default meta;
