/* スリットスキャン(行ごとに過去を表示) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slit-scan-time-displacement",
  cat: "interpolation",
  kind: "motion",
  order: 2490,
  title: "スリットスキャン(行ごとに過去を表示)",
  aka: ["Slit-Scan"],
  summary: "各行が違う時刻を担うため、動く物は時間方向へ引き伸ばされた形として写る。デモでは行ごとに時刻のずれた帯の並びとして見せる。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "全行が同じ時刻の絵", on: "行ごとに時刻がずれる絵" },
  values: ["loop 10s", "count 76 · freq 8", "cycles 4 / loop · amp 0.37", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
