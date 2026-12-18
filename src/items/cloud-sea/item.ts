/* 雲海 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloud-sea",
  cat: "shader-weather",
  kind: "shader",
  order: 60,
  title: "雲海",
  aka: ["Sea of Clouds", "雲海", "雲の海"],
  summary: "山頂から見下ろすと、谷を埋めた雲の層が海のように広がり、高い峰だけが島のように突き出る。雲の上面は FBM ノイズで起伏を作り、太陽側を明るく、影側を青くすると厚みが出る。雲がゆっくり流れることで高度感が伝わる。",
  loop: 12,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "calm", "immersive"],
  compare: { off: "晴れて谷底まで見える", on: "雲が谷を埋め、峰だけが島になる" },
  values: ["loop 12s", "雲の上面 FBM 5 オクターブ", "雲は12sかけて流れ、ループで戻る", "峰 3 つ · 太陽は右上", "雲の影側 青 #59709e"],
  related: ["depth-fog", "fbm-terrain-height", "smoke-rise"]
};
export default meta;
