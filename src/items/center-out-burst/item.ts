/* 中心から弾ける(距離で遅らせる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "center-out-burst",
  cat: "motion-physics",
  kind: "motion",
  order: 50,
  title: "中心から弾ける(距離で遅らせる)",
  aka: ["Center Out Burst", "中心からの放射"],
  summary: "格子の中心に近い物から順に、外へ弾けながら持ち上がる。遅れも移動量も中心からの距離で決まるので、波と広がりが同じ向きにそろって放射状に見える。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["bold", "brisk"],
  compare: { off: "全部いっせいに広がる", on: "中心に近い順に弾ける" },
  values: ["9×7 = 63 個 · 間隔 0.42", "遅れ = 中心からの距離 / 最大距離 × 2.0s", "開始 0.4s · 弾ける時間 0.9s", "外へ 1.5 倍 · 上へ 0.6"],
  related: ["edge-in-converge", "spiral-delay-order", "radial-ripple"]
};
export default meta;
