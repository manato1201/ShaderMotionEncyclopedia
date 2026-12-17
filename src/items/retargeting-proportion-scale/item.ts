/* リターゲットと体格差の補正 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "retargeting-proportion-scale",
  cat: "constraints",
  kind: "motion",
  order: 2190,
  title: "リターゲットと体格差の補正",
  aka: ["Motion Retargeting"],
  summary: "背の高い対象へ同じ歩行を移すと歩幅が合わず足が滑るため、比率に応じて補正する。デモでは連なりの動きを動作移植の模式として見せ、体格差への補正は考え方として示す。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "そのまま移すと足が滑る", on: "比率に応じて補正して移す" },
  values: ["loop 10s", "count 73 · freq 10", "cycles 4 / loop · amp 0.33", "#b45309 → #fcd34d → #38bdf8"],
};
export default meta;
