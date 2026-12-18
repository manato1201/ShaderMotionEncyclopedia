/* 体格差リターゲット(歩幅の補正) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "retargeting-proportion-scale",
  cat: "motion-blend",
  kind: "motion",
  order: 280,
  title: "体格差リターゲット(歩幅の補正)",
  aka: ["Motion Retargeting"],
  summary: "同じ歩行モーションを体格の違う人物へ移すとき、歩幅と回転数を脚の長さに合わせて直すと、背の高い人も低い人も足が地面に合う。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "そのまま移すと足が滑る", on: "歩幅と回転数を体格に合わせる" },
  values: ["loop 10s", "歩幅/脚長 0.92", "地面速度 1.55/s"],
};
export default meta;
