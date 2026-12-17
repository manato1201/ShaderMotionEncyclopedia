/* ブルーノイズによるレイ開始位置のずらし — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blue-noise-ray-start-jitter",
  cat: "volumetrics",
  kind: "shader",
  order: 2110,
  title: "ブルーノイズによるレイ開始位置のずらし",
  aka: ["Blue Noise Jitter"],
  summary: "開始位置を画素ごとにずらすと積分の誤差が縞から高周波のノイズへ変わり、時間方向の平均と組み合わせやすくなる。デモでは縞が消えて細かい粒状感になる様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "開始位置がそろい縞が出る", on: "ずらしで縞が粒状感に分散する" },
  values: ["loop 8s", "count 18 · freq 14", "cycles 2 / loop · amp 0.36", "#14213d → #3a86ff → #caf0f8"],
};
export default meta;
