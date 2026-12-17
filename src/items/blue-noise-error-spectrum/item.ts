/* ブルーノイズの誤差スペクトル — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blue-noise-error-spectrum",
  cat: "sampling",
  kind: "shader",
  order: 2130,
  title: "ブルーノイズの誤差スペクトル",
  aka: ["Blue Noise Sampling"],
  summary: "同じ量の誤差でも、大きなむらではなく細かい粒に分散させると知覚されにくい。デモでは点群の散らばりとして、誤差を細かい粒度へ寄せる考え方をなぞらえる。",
  loop: 6,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "大きなむらや固まりが目立つ", on: "細かい粒に分散して目立たない" },
  values: ["loop 6s", "count 92 · freq 11", "cycles 1 / loop · amp 0.22", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
