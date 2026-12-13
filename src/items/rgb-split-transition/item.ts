/* RGB分割(色がずれて替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rgb-split-transition",
  cat: "transition",
  kind: "motion",
  order: 1120,
  title: "RGB分割(色がずれて替わる)",
  aka: ["RGB Split", "色ずれ遷移", "グリッチ遷移"],
  summary: "赤と青の成分が左右にずれて絵が色割れし、ずれの頂点で場面を替えてから色が重なり直すつなぎ方。電子的な故障や信号の切り替えの合図として強い。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "色をずらして入れ替え、重ね直す" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "ずれは最大 ±0.02(画面幅比)",
    "入れ替え 3.0s / 8.0s(最大のずれ)",
    "ずれ量は sin(πp) に比例",
  ],
  related: ["blur-transition", "spin-transition", "radial-blur"],
};
export default meta;
