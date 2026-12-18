/* 減速して止まる(イーズアウト) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "decelerate-move",
  cat: "motion-basic",
  kind: "motion",
  order: 70,
  title: "減速して止まる(イーズアウト)",
  aka: ["Decelerate", "Ease Out", "減速"],
  summary: "勢いよく出発して、終点に近づくほどゆっくりになり、静かに止まる動き。UI の要素が定位置に収まる感じや、滑って止まる物の動きの基本になる。",
  loop: 6,
  uses: ["ui", "film", "game"],
  impressions: ["soft", "calm"],
  compare: { off: "等速で進む", on: "減速して止まる" },
  values: ["距離 3.2 · 移動 2.4s", "p = 1 − (1 − u)²", "速さ 2.67 → 0 /s", "目盛りの間隔が詰まる"],
  related: ["linear-move", "accelerate-move", "back-ease-move", "elastic-overshoot-move"]
};
export default meta;
