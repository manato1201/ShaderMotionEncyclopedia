/* 跳ねる波(点が列ごとに跳ぶ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bounce-wave-dots",
  cat: "array",
  kind: "motion",
  order: 1130,
  title: "跳ねる波(点が列ごとに跳ぶ)",
  aka: ["Bounce Wave Dots", "跳躍の波"],
  summary: "点の格子を左の列から順に跳ねさせる。跳ねの高さは放物線で決まるので、上がりと下りが対称になり、列ごとの遅れで跳ねの山が横へ進む。",
  loop: 6,
  uses: ["game", "ui", "film"],
  impressions: ["brisk", "soft"],
  compare: { off: "全部いっせいに跳ねる", on: "左の列から順に跳ねる" },
  values: ["11×4 = 44 個 · 列間隔 0.36 · 行間隔 0.48", "遅れ = 列 / 10 × 2.0s", "開始 0.4s · 跳ねる時間 0.85s", "高さ 0.85 · 伸び 1.18 倍"],
  related: ["grid-wave-delay", "scale-wave-grid", "bounce-decay"],
};
export default meta;
