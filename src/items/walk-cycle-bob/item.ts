/* 歩行の上下動(歩きの周期) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "walk-cycle-bob",
  cat: "motion-character",
  kind: "motion",
  order: 330,
  title: "歩行の上下動(歩きの周期)",
  aka: ["Walk Cycle", "歩行周期", "体の上下動"],
  summary: "左右の脚が交互に前へ出る周期に合わせて、体が 1 歩ごとに小さく上下し、腕が脚と逆に振れる歩きの基本形。上下動がないと滑って進むように見える。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "脚も体も止まったまま滑る", on: "脚と腕と上下動がそろう" },
  values: ["2 歩で 1 周期(2s) · 4s に 2 周期", "体の上下動 0.07", "脚の振れ ±28°", "腕は脚と逆位相 ±22°"],
  related: ["idle-breathing", "hold-pose-timing", "stretch-anticipation", "steps-stop-motion"]
};
export default meta;
