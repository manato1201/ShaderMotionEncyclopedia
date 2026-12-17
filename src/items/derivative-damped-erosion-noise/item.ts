/* 微分で抑える侵食ノイズ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "derivative-damped-erosion-noise",
  cat: "procedural",
  kind: "shader",
  order: 2250,
  title: "微分で抑える侵食ノイズ",
  aka: ["Derivative-Damped / Erosion Noise"],
  summary: "斜面が均され、侵食を受けた地形のような質感になる。デモでは斜面が滑らかになる場として見せ、斜面にも細部が残る場との対比で原理が読めるようにする。",
  loop: 10,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "斜面にも細部が残る場", on: "斜面が滑らかになる場" },
  values: ["loop 10s", "count 24 · freq 11", "cycles 1 / loop · amp 0.29", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
