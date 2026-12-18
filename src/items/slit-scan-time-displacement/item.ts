/* 行ごとに過去を映すスリットスキャン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slit-scan-time-displacement",
  cat: "motion-special",
  kind: "motion",
  order: 150,
  title: "行ごとに過去を映すスリットスキャン",
  aka: ["Slit-Scan"],
  summary: "画面の行ごとに違う時刻を表示するため、動く物は時間方向へ引き伸ばされた形として写る。デモは夕方の街並みを走る車を水平8帯に分け、帯ごとに時刻をずらして車体・看板・街灯が境界で段差になってずれる様子を見せる。写真と映像の古典的な特殊効果。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "全行が同じ時刻の映像", on: "水平8帯ごとに過去がずれて段差になる" },
  values: ["loop 10s", "ずれ2.2s", "水平8帯", "走る車"],
};
export default meta;
