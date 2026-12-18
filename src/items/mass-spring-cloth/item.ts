/* 質点とばねの布(波が伝わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "mass-spring-cloth",
  cat: "motion-blend",
  kind: "motion",
  order: 210,
  title: "質点とばねの布(波が伝わる)",
  aka: ["Mass-Spring Cloth", "クロスシミュレーション", "質点ばね"],
  summary: "布を質点の格子とばねで表すと、揺れは隣へ順に伝わり、下の列ほど遅れて大きく振れる。ここでは伝わる波の式で、固定した上端から下へ位相が遅れる様子を表す。",
  loop: 6,
  uses: ["game", "film", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "位相をそろえて揺れる", on: "波が下へ伝わる" },
  values: ["格子 9×7 · 間隔 0.22", "振幅 最大 0.16", "行ごとの遅れ 0.55 rad", "3 周期 / 6s"],
  related: ["rope-swing", "chain-swing-links", "wind-force-push"]
};
export default meta;
