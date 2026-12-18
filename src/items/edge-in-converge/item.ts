/* 縁から集まる(外側が先に動く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "edge-in-converge",
  cat: "motion-basic",
  kind: "motion",
  order: 80,
  title: "縁から集まる(外側が先に動く)",
  aka: ["Edge In Converge", "外側からの収束"],
  summary: "広がって置かれた格子が、外側の物から順に中心へ寄って元の格子に収まる。中心から弾ける動きの逆向きで、遅れは距離が大きいほど小さい。",
  loop: 6,
  uses: ["film", "ui", "product"],
  impressions: ["calm", "explanatory"],
  compare: { off: "全部いっせいに集まる", on: "外側から順に集まる" },
  values: ["9×7 = 63 個 · 間隔 0.38", "遅れ = (1 − 中心からの距離 / 最大距離) × 2.0s", "開始 0.4s · 集まる時間 0.9s", "広がり 1.65 倍 → 1 倍"],
  related: ["center-out-burst", "spiral-delay-order", "radial-ripple"],
};
export default meta;
