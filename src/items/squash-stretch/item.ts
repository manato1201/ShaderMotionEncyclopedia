/* つぶれと伸び(弾む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "squash-stretch",
  cat: "motion-basic",
  kind: "motion",
  order: 260,
  title: "つぶれと伸び(弾む)",
  aka: ["Squash and Stretch", "スカッシュ&ストレッチ", "体積を保つ変形"],
  summary: "弾む球を、速く動くときは進む向きに伸ばし、着地の間はつぶす。縦の倍率に対して横を 1/√ 倍にして体積を保つので、形が変わっても量感は同じまま、柔らかさと勢いが伝わる。",
  loop: 3,
  uses: ["game", "ui", "film"],
  impressions: ["brisk", "soft"],
  compare: { off: "形が変わらない", on: "着地でつぶれ、上昇で伸びる" },
  values: [
    "sy = 1 + 0.35 · |v| / vmax",
    "接地 sy = 1 − 0.42 · sin(πw)",
    "sx = sz = 1 / √sy",
    "空中 0.88s · 接地 0.12s",
    "高さ 1.5 · 半径 0.32",
  ],
  related: ["spring-settle", "bounce-decay", "follow-through"]
};
export default meta;
