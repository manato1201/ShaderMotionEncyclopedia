/* 一度だけ行き過ぎる(バック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "back-ease-move",
  cat: "motion-basic",
  kind: "motion",
  order: 40,
  title: "一度だけ行き過ぎる(バック)",
  aka: ["Back Ease", "Ease Out Back", "行き過ぎ"],
  summary: "目標を一度だけ少し通り過ぎて、すぐに戻って止まる動き。弾性ほど騒がしくなく、カードやボタンが「収まった」手応えを出すのによく使われる。",
  loop: 6,
  uses: ["ui", "game", "product"],
  impressions: ["brisk", "soft"],
  compare: { off: "行き過ぎずに止まる", on: "一度だけ行き過ぎる" },
  values: ["距離 2.6 · 移動 2.4s", "行き過ぎ 約 +0.26(距離の 10%)", "係数 c1 = 1.70158", "振動は 1 回だけ"],
  related: ["elastic-overshoot-move", "decelerate-move", "accelerate-move", "spring-settle"]
};
export default meta;
