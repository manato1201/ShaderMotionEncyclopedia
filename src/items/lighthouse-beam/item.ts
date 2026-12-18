/* 灯台の回る光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lighthouse-beam",
  cat: "shader-light",
  kind: "shader",
  order: 380,
  title: "灯台の回る光",
  aka: ["Lighthouse Beam", "回転灯", "光の束"],
  summary:
    "灯室から伸びる光の束を一定の速さで回し、周りの目印を順に照らす。目印が光るのは束が正面を向いた一瞬だけなので、回転の周期が明滅として読める。",
  loop: 8,
  uses: ["film", "game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "固定の光", on: "光の束が回る" },
  values: [
    "ループ 8s · 1 回転",
    "角度 θ = 2πt/8",
    "固定時 -0.7rad(-40°)",
    "目印 pow(max(cosθ,0),18)",
    "束の長さ 5.2 · 半径 0.85",
  ],
  related: ["candle-flicker", "spot-sweep"]
};
export default meta;
