/* ランニングサイクル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "run-cycle",
  cat: "motion-character",
  kind: "motion",
  order: 290,
  title: "ランニングサイクル",
  aka: ["Run Cycle", "ランニング", "走行周期"],
  summary: "走りは歩きと違い、両足が地面を離れる滞空期がある。脚は大きく前後に振れ、膝は後ろで深く曲がり、腕は肘を曲げて前後に振る。前傾と大きな上下動がそろうと、速く進んでいることが一目で分かる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["brisk", "bold"],
  compare: { off: "脚が止まったまま滑る", on: "滞空期のある走り" },
  values: ["loop 4s · 2.5 歩/s", "脚の振れ ±52°", "膝 後ろで最大 95°", "前傾 12° · 上下動 0.11", "腕は脚と逆位相"],
  related: ["walk-cycle-bob", "jump-arc", "arm-swing-counter-rotation"]
};
export default meta;
