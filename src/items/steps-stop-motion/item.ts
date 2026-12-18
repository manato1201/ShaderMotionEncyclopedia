/* コマ送りで進む(ステップ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "steps-stop-motion",
  cat: "motion-basic",
  kind: "motion",
  order: 270,
  title: "コマ送りで進む(ステップ)",
  aka: ["Steps", "Stop Motion", "コマ落ち"],
  summary: "滑らかに補間せず、決めたコマ数だけ姿勢を切り替えて進む動き。人形アニメやドット絵のような手作り感と、機械的な刻みが出る。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "滑らかに進む", on: "8 コマで切り替える" },
  values: ["距離 3.2 · 移動 2.4s", "8 コマ · 1 コマ 0.3s", "p = floor(8u) / 8", "姿勢もコマごとに切り替える"],
  related: ["linear-move", "hold-pose-timing", "walk-cycle-bob", "idle-breathing"]
};
export default meta;
