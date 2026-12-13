/* 中心から広がる時間差 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "radial-stagger",
  cat: "array",
  kind: "motion",
  order: 100,
  title: "中心から広がる時間差",
  aka: ["Radial Stagger", "放射状の時間差", "波紋状の遅延"],
  summary:
    "格子に並んだ物へ、中心からの距離に比例した遅れを与える。同じ上下動でも位相が輪ごとにずれるので、山が中心から外へ波紋のように広がって見える。",
  loop: 2.4,
  uses: ["ui", "game", "diagram"],
  impressions: ["brisk", "soft"],
  compare: { off: "一斉", on: "中心からの距離で遅れる" },
  values: [
    "9×9 格子 · 間隔 0.5",
    "遅れ 0.45s/単位",
    "最大遅れ 1.27s(四隅)",
    "振幅 0.85",
    "周期 2.4s",
    "h = 0.85·(0.5−0.5cos(2π(t−遅れ)/2.4))",
  ],
  related: ["wave-bars", "cascade-fall", "ring-rotate"],
};
export default meta;
