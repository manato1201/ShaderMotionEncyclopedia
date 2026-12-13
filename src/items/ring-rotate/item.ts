/* 輪に並べて回す — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ring-rotate",
  cat: "array",
  kind: "motion",
  order: 120,
  title: "輪に並べて回す",
  aka: ["Circular Array", "円形配置", "カルーセル配置"],
  summary: "同じ物を角度の等間隔で輪に並べ、輪ごと回す。各自の角度に同じ回転を足すだけなので間隔は崩れず、順序が輪の上を巡っていく様子が見える。",
  loop: 6,
  uses: ["ui", "game", "product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一列", on: "輪に並べて回す" },
  values: [
    "12個 · 30°間隔",
    "半径 2.0",
    "1周 6s(60°/s)",
    "高さ 0.55 → 1.21(0.06刻み)",
    "一列の間隔 0.42",
  ],
  related: ["radial-stagger", "wave-bars"],
};
export default meta;
