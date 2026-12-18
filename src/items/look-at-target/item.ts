/* 目標を見続ける(注視) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "look-at-target",
  cat: "motion-blend",
  kind: "motion",
  order: 200,
  title: "目標を見続ける(注視)",
  aka: ["Look At", "注視", "向きの追従"],
  summary: "動く目標の位置から向きを毎フレーム計算し、常にそちらを向かせる仕組み。目や砲塔、カメラの向きを手で打たずに、目標との関係で決められる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["explanatory", "tense"],
  compare: { off: "正面を向いたまま", on: "目標を見続ける" },
  values: ["目標は半径 1.9 の円を 6s で一周", "向きは目標への方向そのもの", "上下の傾きも追う", "遅れなし(即時)"],
  related: ["head-turn-tracking", "path-follow-curve", "secondary-motion", "idle-breathing"]
};
export default meta;
