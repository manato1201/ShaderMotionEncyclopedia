/* 時間的エイリアシングと車輪の逆回転 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-aliasing-wagon-wheel",
  cat: "sampling",
  kind: "shader",
  order: 2250,
  title: "時間的エイリアシングと車輪の逆回転",
  aka: ["Temporal Aliasing"],
  summary: "車輪のスポークが一フレームでスポーク間隔よりわずかに少なく進むと戻ったように見え、ちょうど間隔分では止まって見える。デモでは回転体の羽根が回る様子として、見かけの向きの反転をなぞらえる。",
  loop: 10,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "実際の回転方向そのまま", on: "逆回転や静止に見える" },
  values: ["loop 10s", "count 8 · freq 6", "cycles 1 / loop · amp 0.26", "#5f0f40 → #fb8b24 → #e36414"],
};
export default meta;
