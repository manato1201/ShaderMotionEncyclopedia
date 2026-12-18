/* 曲線の道筋を進む(パス追従) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "path-follow-curve",
  cat: "motion-basic",
  kind: "motion",
  order: 160,
  title: "曲線の道筋を進む(パス追従)",
  aka: ["Path Follow", "ベジェ曲線", "軌跡"],
  summary: "直線ではなく、制御点で決めた曲線の上を進み、向きも曲線の接線に合わせる動き。投げた物やカメラ、文字の流れなど、道筋そのものを見せたいときに使う。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["calm", "explanatory"],
  compare: { off: "直線で進む", on: "曲線の道筋を進む" },
  values: ["制御点 4 つ · 3 次ベジェ", "往復 6s(片道 2.4s)", "向きは接線に合わせる", "道筋の線を床に描く"],
  related: ["linear-move", "look-at-target", "overlapping-action", "decelerate-move"]
};
export default meta;
