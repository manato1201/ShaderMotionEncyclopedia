/* 動き出す前の姿勢の先回り — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anticipatory-postural-adjustment",
  cat: "body",
  kind: "motion",
  order: 2020,
  title: "動き出す前の姿勢の先回り",
  aka: ["Anticipatory Postural Adjustment"],
  summary: "腕を速く上げると体は反動で揺れるため、体は先回りして備える。デモでは関節の連なりの位相差を、土台側が主動作より先に備える模式として見せる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "主動作と同時に体が揺れる", on: "土台が先に動いて備える" },
  values: ["loop 5s", "count 18 · freq 5", "cycles 2 / loop · amp 0.24", "#ffd166 → #ef476f → #118ab2"],
};
export default meta;
