/* キラカード(ホログラム箔) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "holographic-card",
  cat: "shader-surface",
  kind: "shader",
  order: 1250,
  title: "キラカード(ホログラム箔)",
  aka: ["Holo Foil", "トレーディングカード", "虹色箔"],
  summary: "カードの絵の上に、見る角度で色相が回る虹色の箔と、細かい粒のきらめきを重ねる。カードを傾けるたびに虹の帯が絵の上を流れ、箔は全面に薄く、明るい所と枠で強く光る。",
  loop: 8,
  uses: ["product", "game", "ui"],
  impressions: ["dreamy", "bold", "soft"],
  compare: { off: "つや消しのカード", on: "角度で虹色に光る箔" },
  values: ["虹の帯 斜め 3 本", "きらめき粒 220 × 308", "傾き ±24° / 8s", "amount 1.0"],
  related: ["iridescent-film", "discrete-glint-microfacets", "fresnel-rim"],
};
export default meta;
