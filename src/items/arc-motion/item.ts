/* 弧を描く動き — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "arc-motion",
  cat: "motion-basic",
  kind: "motion",
  order: 30,
  title: "弧を描く動き",
  aka: ["Arc Motion", "アーク", "円弧の軌跡"],
  summary:
    "2 点の間を直線で結ぶのではなく、少し膨らんだ円弧の上を進ませる。腕や頭のように関節を軸に回る動きは自然と弧になるので、直線で動かすと機械的に見える所が、弧にすると生き物らしくなる。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["soft", "brisk"],
  compare: { off: "直線で動く", on: "弧を描いて動く" },
  values: [
    "弦 3.2 · 弧の高さ 0.9",
    "半径 R 1.87 · 中心角 ±58.7°",
    "弧長 3.84(直線の約1.20倍)",
    "止まる0.6s · 進む2.4s · 戻る2.4s",
    "軌跡の印 13個",
  ],
};
export default meta;
