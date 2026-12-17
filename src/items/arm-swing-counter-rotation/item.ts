/* 腕振りと体幹の反回旋 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "arm-swing-counter-rotation",
  cat: "body",
  kind: "motion",
  order: 2050,
  title: "腕振りと体幹の反回旋",
  aka: ["Arm Swing and Counter-Rotation"],
  summary: "腕を振るのは飾りではなく、脚の回転の反動を消すためである。デモでは関節の連なりの揺れを体幹の回旋の模式として見せ、対側同士の同期は考え方として示す。",
  loop: 10,
  uses: ["film", "ui"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "腕と同側の脚が前に出る", on: "反対側の腕と脚が前に出る" },
  values: ["loop 10s", "count 40 · freq 11", "cycles 1 / loop · amp 0.42", "#b388ff → #651fff → #84ffff"],
};
export default meta;
