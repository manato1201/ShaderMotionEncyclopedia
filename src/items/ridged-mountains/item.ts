/* 稜線の山脈(リジッドノイズ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ridged-mountains",
  cat: "shader-procedural",
  kind: "shader",
  order: 430,
  title: "稜線の山脈(リジッドノイズ)",
  aka: ["Ridged Noise", "リッジノイズ"],
  summary: "ノイズ n を (1 − |2n − 1|)² と折り返すと、値が最大になる所が尖った尾根になる。層を重ねて板を押し上げると、なめらかな丘とは違う、稜線の立った山脈の地形ができる。",
  loop: 8,
  uses: ["game", "film", "diagram"],
  impressions: ["bold", "immersive"],
  compare: { off: "fBm", on: "絶対値で折り返した稜線" },
  values: [
    "5 オクターブ · scale 1.6",
    "height 0.85",
    "ridge = (1 − |2n − 1|)²",
    "模様の流れ 8s で 1 周",
  ],
  related: ["domain-warp", "worley-cracks"]
};
export default meta;
