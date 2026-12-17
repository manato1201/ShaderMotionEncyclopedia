/* 姿勢予測による遅延隠し(外挿で先回りする) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pose-prediction-latency-hiding",
  cat: "interpolation",
  kind: "motion",
  order: 2420,
  title: "姿勢予測による遅延隠し(外挿で先回りする)",
  aka: ["Pose Prediction for Latency Hiding"],
  summary: "先の姿勢を予測して描くと遅れが目立たなくなるが、向きが急に変わると予測が行き過ぎる。デモでは少し先回りして進む要素の並びとして見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "遅れて表示される姿勢", on: "先回りして遅れを消す" },
  values: ["loop 6s", "count 27 · freq 13", "cycles 1 / loop · amp 0.4", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
