/* 位相固定の比 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-locking-ratio",
  cat: "array",
  kind: "motion",
  order: 2190,
  title: "位相固定の比",
  aka: ["Phase Locking Ratio"],
  summary: "速さの比が簡単な分数に近づくと、二つの群の位相差が漂わずに一定の関係を保つ。デモでは比が合ったときに模様が静止し、外れるとゆっくり漂う様子として見せる。",
  loop: 8,
  uses: ["diagram", "ui"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "位相差が漂い続ける", on: "位相差が固定される" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
