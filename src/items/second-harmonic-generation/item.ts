/* 第二高調波発生 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "second-harmonic-generation",
  cat: "optics",
  kind: "shader",
  order: 2230,
  title: "第二高調波発生",
  aka: ["Second Harmonic Generation"],
  summary: "非線形結晶に強い光を通すと波長が半分の光に変換され、例えば赤外光から緑色光が得られる。デモでは板を通った光の色が変わる様子として見せる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "色の変わらない透過", on: "波長が半分になる変換" },
  values: ["loop 8s", "count 80 · freq 7", "cycles 2 / loop · amp 0.4", "#e2e8f0 → #94a3b8 → #0f172a"],
};
export default meta;
