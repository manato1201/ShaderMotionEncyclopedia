/* 半球の環境光(空と地面の色) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  "id": "hemisphere-ambient",
  "cat": "shader-light",
  "kind": "shader",
  "order": 310,
  "title": "半球の環境光(空と地面の色)",
  "aka": [
    "Hemisphere Light",
    "空と地面の色"
  ],
  "summary": "環境光を一様な色にせず、法線が上を向く面には空の青、下を向く面には地面の茶を混ぜて与える。屋外の光の回り込みを、ライトを増やさず安く近似できる。",
  "loop": 6,
  "uses": ["game", "film"],
  "impressions": [
    "calm",
    "explanatory"
  ],
  "compare": { off: "一様な環境光", on: "空と地面の色が回り込む" },
  "values": ["loop 6s", "空 #5ea9ff · 地面 #b06a35", "環境光の強さ 2.6"],
  "related": [
    "half-lambert",
    "fake-subsurface",
    "wrap-lighting"
  ]
};
export default meta;
