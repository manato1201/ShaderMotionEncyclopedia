/* 弾むたびに低くなる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bounce-energy",
  cat: "physics",
  kind: "motion",
  order: 110,
  title: "弾むたびに低くなる(反発係数)",
  aka: ["Restitution", "反発係数", "減衰するバウンド"],
  summary:
    "落とした球は床に当たるたびに勢いを失い、跳ね上がる高さが少しずつ低くなっていく。反発係数 e を決めると最高点は毎回 e の2乗倍になり、弾む間隔も一緒に短くなる。",
  loop: 6,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "同じ高さで弾む", on: "反発係数で高さが落ちる" },
  values: [
    "反発係数 e 0.72 · 最高点は毎回 e²=0.52倍",
    "初めの高さ 1.8 · g 9.8",
    "最高点 1.80 → 0.93 → 0.48 → 0.25",
    "5.2–6.0s で元の高さへ持ち上げて循環",
    "着地付近(高さ0.05以下)で縦0.82倍まで潰す",
    "off は周期1.2sで毎回1.8まで弾む",
  ],
  related: ["newtons-cradle", "squash-stretch", "bounce-decay"],
};
export default meta;
