/* 膨らみの変形 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vertex-bulge",
  cat: "shader-procedural",
  kind: "shader",
  order: 710,
  title: "膨らみの変形",
  aka: ["Vertex Bulge", "膨らみ", "押し出し"],
  summary: "頂点を法線の向きへ押し出す量に、中心からの距離の重みを付けると、滑らかな膨らみができる。重みの幅で、こぶの大きさと柔らかさが決まる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["soft", "brisk"],
  compare: { off: "変形なし", on: "中心から外へ膨らむ" },
  values: ["押し出し 0.35", "重みの幅 sigma 0.55", "中心が 1 周 / 6s", "loop 6s"],
  related: ["twist-deform", "vertex-wave-flag", "snow-on-top"]
};
export default meta;
