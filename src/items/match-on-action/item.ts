/* 動作の途中で切ってつなぐ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "match-on-action",
  cat: "motion-special",
  kind: "motion",
  order: 100,
  title: "動作の途中で切ってつなぐ",
  aka: ["Match on Action"],
  summary: "跳躍の途中で室内から屋上へ画が変わっても、動作が続いていれば継ぎ目は気づかれにくい。デモは室内と屋上の2つの舞台を並べ、カットの相手側に同じ姿勢のゴーストを残して接続を見せる。着地して止まってから切り替わる場合と比べる。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "着地して止まってから画が替わる", on: "跳躍の途中で室内→屋上へ切れる" },
  values: ["loop 10s", "跳躍周期 2.5s", "カットは空中 1.20s", "姿勢と速度が連続"],
};
export default meta;
