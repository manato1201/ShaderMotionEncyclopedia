/* スピードランプ(途中で倍率を切り替える) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "speed-ramping-rate-change",
  cat: "interpolation",
  kind: "motion",
  order: 2320,
  title: "スピードランプ(途中で倍率を切り替える)",
  aka: ["Speed Ramping"],
  summary: "倍率の切り替え自体を滑らかにすると、速さの変化が衝撃にならずに見せ場へ寄せられる。デモでは途中で進み方が切り替わる軌跡として見せる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "倍率が一定のまま進む", on: "途中で倍率が切り替わる" },
  values: ["loop 6s", "count 30 · freq 9", "cycles 3 / loop · amp 0.28", "#7209b7 → #f72585 → #4cc9f0"],
};
export default meta;
