/* 伸縮ボーンIKの伸び量制限と配分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stretchy-ik-bone-scaling",
  cat: "motion-blend",
  kind: "motion",
  order: 370,
  title: "伸縮ボーンIKの伸び量制限と配分",
  aka: ["Stretchy IK Limits"],
  summary: "目標までの不足分に応じて骨を伸ばす量へ上限と緩やかな立ち上がりを設け、伸びを複数の骨へ配分する。デモでは手が目標へ近づくにつれて腕が少しずつ伸び、上限で止まる様子として見せる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "際限なく伸びる腕", on: "上限まで滑らかに伸びる腕" },
  values: ["loop 8s", "count 52 · freq 3", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
