/* タイムリマップ曲線(再生時刻から素材時刻へ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "time-remapping-curve",
  cat: "interpolation",
  kind: "motion",
  order: 2300,
  title: "タイムリマップ曲線(再生時刻から素材時刻へ)",
  aka: ["Time Remapping Curve"],
  summary: "再生時刻を素材の時刻へ写す曲線を描くことで、止める、戻す、飛ばすを一つの写像で表せる。デモでは写像の傾きに応じて進み方が変わる要素の並びとして見せる。",
  loop: 4,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "時刻がそのまま流れる", on: "写像で進み方が形作られる" },
  values: ["loop 4s", "count 16 · freq 3", "cycles 1 / loop · amp 0.18", "#4361ee → #4cc9f0 → #ffd60a"],
};
export default meta;
