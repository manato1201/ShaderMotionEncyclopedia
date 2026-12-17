/* 履歴の分散クリッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "history-variance-clipping",
  cat: "sampling",
  kind: "shader",
  order: 2090,
  title: "履歴の分散クリッピング",
  aka: ["Variance Clipping"],
  summary: "過去の色が現在の近傍にあり得ない値なら、近傍の平均とばらつきから決めた範囲の端まで引き戻す。デモでは棒の列の高さの散らばりとして、許容範囲へ切り詰める考え方をなぞらえる。",
  loop: 8,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "古い色が尾を引く", on: "範囲外の履歴が切り詰められる" },
  values: ["loop 8s", "count 40 · freq 4", "cycles 1 / loop · amp 0.34", "#606c38 → #dda15e → #fefae0"],
};
export default meta;
