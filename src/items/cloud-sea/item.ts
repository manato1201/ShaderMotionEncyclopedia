/* 雲海 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloud-sea",
  cat: "shader-weather",
  kind: "shader",
  order: 60,
  title: "雲海",
  aka: ["Sea of Clouds", "雲海", "雲の海"],
  summary: "山頂から見下ろすと、谷を埋めた雲の層が海のように広がり、高い峰だけが島のように突き出る。雲は 3D ノイズの体積レイマーチングで描き、上面の起伏に太陽の明暗が付く。タイル可能なノイズを 1 周期ぶん流すので、形が飛ばずにゆっくり流れる。",
  loop: 12,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "calm", "immersive"],
  compare: { off: "晴れて谷底まで見える", on: "雲が谷を埋め、峰だけが島になる" },
  values: ["loop 12s", "視線 56 歩 · 光 6 歩", "12s で 20 単位流れて周期で閉じる"],
  related: ["depth-fog", "fbm-terrain-height", "smoke-rise"]
};
export default meta;
