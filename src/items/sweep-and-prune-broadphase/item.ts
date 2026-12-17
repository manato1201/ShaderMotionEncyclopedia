/* 軸掃引法(スイープ・アンド・プルーン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sweep-and-prune-broadphase",
  cat: "physics",
  kind: "motion",
  order: 2090,
  title: "軸掃引法(スイープ・アンド・プルーン)",
  aka: ["Sweep and Prune"],
  summary: "前フレームの並びを少し直すだけで済むため、動きの小さい場面では候補の更新が安く済む。デモでは軸上の区間が重なる組だけが結ばれる様子として見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "毎回すべて比べ直す", on: "並びの更新で候補を追う" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
