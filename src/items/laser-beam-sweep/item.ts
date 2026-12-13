/* レーザーの走査(細い光の線がなぞる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "laser-beam-sweep",
  cat: "lightmove",
  kind: "motion",
  order: 1080,
  title: "レーザーの走査(細い光の線がなぞる)",
  aka: ["Laser Sweep", "ビーム走査"],
  summary: "細いレーザーの線が壁や物をなぞり、当たった点だけが強く光る。線そのものと着弾点の明るさが、測定や照準のような正確さの印象を作る。走査の軌跡の形で、機械の性格が伝わる。",
  loop: 6,
  uses: ["game", "film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "中央に固定", on: "左右へ走査する" },
  values: ["走査 ±2.4 · 往復 6s", "x = 2.4·cos(2πt/6)", "線の半径 0.012", "着弾点の発光 4.0"],
  related: ["sweeping-searchlight", "moving-spotlight", "emergency-light-rotate"],
};
export default meta;
