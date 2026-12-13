/* 大きさの波(中心から膨らむ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "scale-wave-grid",
  cat: "array",
  kind: "motion",
  order: 1100,
  title: "大きさの波(中心から膨らむ)",
  aka: ["Scale Wave Grid", "拡大の波"],
  summary: "格子の球を、中心からの距離で遅らせて膨らませる。平面上の位置は変えず(中心の高さは倍率に合わせる)、大きさの山が輪になって広がるので、格子の秩序を保ったまま波だけが見える。",
  loop: 6,
  uses: ["ui", "game", "diagram"],
  impressions: ["soft", "brisk"],
  compare: { off: "全部いっせいに膨らむ", on: "中心に近い順に膨らむ" },
  values: ["9×7 = 63 個 · 間隔 0.42 · 半径 0.16", "遅れ = 中心からの距離 / 最大距離 × 2.2s", "開始 0.4s · 山の幅 1.2s", "倍率 0.55 → 1.5"],
  related: ["color-wave-grid", "center-out-burst", "radial-ripple"],
};
export default meta;
