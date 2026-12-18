/* スピードランプ(見せ場でスロー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "speed-ramping-rate-change",
  cat: "motion-special",
  kind: "motion",
  order: 180,
  title: "スピードランプ(見せ場でスロー)",
  aka: ["Speed Ramping"],
  summary: "再生倍率を途中で切り替える演出。スケートボーダーが跳ぶ瞬間だけ時間が遅くなり、板の回転が見える。同じ跳躍軌跡上に、速い助走では青緑の残像が疎に、スローの頂点では橙色の残像が密に並ぶので倍率の変化が静止画でも読める。倍率の切り替え自体を滑らかにすると衝撃にならない。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "倍率が一定のまま", on: "見せ場でスローになる" },
  values: ["loop 6s", "slow 0.16x", "ramp 0.8s"],
};
export default meta;
