/* スローモーション(時間倍率を下げる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slow-motion-time-scale",
  cat: "interpolation",
  kind: "motion",
  order: 2310,
  title: "スローモーション(時間倍率を下げる)",
  aka: ["Slow Motion Time Scale"],
  summary: "時間倍率を下げると速い現象の途中経過を観察できるが、素材の時間解像度が不足すると粗さが出る。デモでは同じ軌跡をゆっくり辿る要素として見せる。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "実時間で一瞬に過ぎる", on: "引き伸ばされて見える" },
  values: ["loop 5s", "count 23 · freq 6", "cycles 2 / loop · amp 0.23", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
