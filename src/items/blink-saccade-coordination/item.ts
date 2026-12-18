/* まばたきと視線の跳躍 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blink-saccade-coordination",
  cat: "motion-character",
  kind: "motion",
  order: 40,
  title: "まばたきと視線の跳躍",
  aka: ["Blink-Saccade Coordination"],
  summary: "視線は滑らかに流れず、注視対象へ跳躍して移る。その跳躍の瞬間にまばたきが重なることが多い。顔のクローズアップで、跳躍とまばたきの同期と、滑らかな追従を比べる。",
  loop: 4,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "視線が滑らかに流れ、まばたきは別時刻", on: "視線の跳躍にまばたきが重なる" },
  values: ["loop 4s", "跳躍 0.09s", "注視対象 4 つ", "注視中はまばたき抑制"],
};
export default meta;
