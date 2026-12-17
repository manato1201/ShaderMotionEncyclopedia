/* 弧長パラメータ化(形はそのまま等速に) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "arc-length-reparameterization",
  cat: "interpolation",
  kind: "motion",
  order: 2130,
  title: "弧長パラメータ化(形はそのまま等速に)",
  aka: ["Arc-Length Reparameterization"],
  summary: "曲線の形は変えず進む速さだけをそろえるため、曲がりの強い所で詰まる動きを直せる。デモでは曲線上に等間隔で並ぶ標本点として見せる。",
  loop: 6,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "曲がりで詰まる移動", on: "等間隔で進む移動" },
  values: ["loop 6s", "count 27 · freq 13", "cycles 1 / loop · amp 0.4", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
