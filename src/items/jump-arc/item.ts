/* ジャンプの放物線 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jump-arc",
  cat: "body",
  kind: "motion",
  order: 130,
  title: "ジャンプの放物線",
  aka: ["Jump Arc", "放物線ジャンプ", "頂点の滞空"],
  summary:
    "跳び上がりの高さを、時間に対する放物線 h = H·4u(1-u) で決める。頂点付近では縦の速度がほぼ 0 になって一瞬滞空し、着地に近づくほど速くなるので、重さと勢いが同時に出る。",
  loop: 4,
  uses: ["game", "film", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "等速で上下", on: "放物線(頂点で遅い)" },
  values: [
    "高さ 1.8",
    "滞空 2.0s · 休止 2.0s",
    "h = 1.8·4u(1-u)",
    "縦速度 +3.6 → 0 → -3.6 /s",
    "点列 13 点(滞空を 1/12 刻み)",
  ],
  related: ["cascade-fall", "wave-bars"],
};
export default meta;
