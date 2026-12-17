/* 最大化ポアソン・ディスク(被覆の保証) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "poisson-disk-min-distance",
  cat: "array",
  kind: "motion",
  order: 2050,
  title: "最大化ポアソン・ディスク(被覆の保証)",
  aka: ["Maximal Poisson-Disk Sampling"],
  summary: "最小距離だけでは空白が残りうるが、もう一点も追加できない最大化配置まで進めると被覆も保証される。デモでは近すぎる候補が消え、均一な密度の点群が残る様子として見せる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["soft", "calm"],
  compare: { off: "固まりと空白のある乱数配置", on: "最小距離と被覆を保つ最大化配置" },
  values: ["loop 6s", "count 72 · freq 10", "cycles 1 / loop · amp 0.25", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
