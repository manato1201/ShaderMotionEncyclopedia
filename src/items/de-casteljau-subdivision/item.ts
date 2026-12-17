/* ド・カステリョの分割(割合混合を繰り返す評価) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "de-casteljau-subdivision",
  cat: "interpolation",
  kind: "motion",
  order: 2240,
  title: "ド・カステリョの分割(割合混合を繰り返す評価)",
  aka: ["De Casteljau Subdivision"],
  summary: "混ぜる操作の繰り返しだけで曲線上の点が得られ、途中の点列が分割後の制御点になるため数値的に安定である。デモでは段階ごとに点列が曲線へ寄っていく並びとして見せる。",
  loop: 8,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "式を直接評価する", on: "割合混合の繰り返しで寄っていく" },
  values: ["loop 8s", "count 31 · freq 7", "cycles 4 / loop · amp 0.19", "#9b5de5 → #00f5d4 → #fee440"],
};
export default meta;
