/* シンプレックスノイズ(斜めの格子) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "simplex-noise",
  cat: "procedural",
  kind: "shader",
  order: 1020,
  title: "シンプレックスノイズ(斜めの格子)",
  aka: ["Simplex Noise", "単体ノイズ"],
  summary: "空間を斜めにゆがめて四面体の格子で測るノイズで、軸方向の偏りが少なく、次元が上がっても計算が増えにくい。パーリンノイズと同じ用途で、より均一なうねりが得られる。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["calm", "explanatory"],
  compare: { off: "パーリンノイズ", on: "シンプレックスノイズ" },
  values: ["scale 2.4", "ゆがみ 1/3・戻し 1/6", "出力 約 −1〜1", "8s ループ"],
  related: ["perlin-gradient-noise", "value-noise", "billow-noise"],
};
export default meta;
