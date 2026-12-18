/* 移動するスポットライト(光源ごと横へ運ぶ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "moving-spotlight",
  cat: "shader-light",
  kind: "shader",
  order: 400,
  title: "移動するスポットライト(光源ごと横へ運ぶ)",
  aka: ["Moving Spotlight", "トラッキングスポット"],
  summary: "スポットライトの器具そのものをレールの上で横へ運び、斜め前方へ向けた光の円を床の上を滑らせる。向きだけを振るのと違い、影の落ちる向きがほぼ変わらないまま明るい場所だけが移る。演者を追うフォロースポットの基本形。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "器具は中央に固定", on: "器具ごと横へ運ぶ" },
  values: ["移動 ±2.2 · 往復 8s", "x = 2.2·cos(2πt/8)", "スポット半角 14° · penumbra 0.5", "高さ 4.6"],
  related: ["sweeping-searchlight", "spot-sweep", "laser-beam-sweep"]
};
export default meta;
