/* 遅れてついてくる(フォロースルー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "follow-through",
  cat: "motion-basic",
  kind: "motion",
  order: 100,
  title: "遅れてついてくる(フォロースルー)",
  aka: ["Follow Through", "オーバーラップ", "揺れ戻し"],
  summary: "根元が止まっても、先につながった部分は少し遅れて動き出し、行き過ぎてから揺れ戻って止まる。節ごとに時間をずらし、先ほど減衰の弱いばねで追わせると、柔らかさと重さが一緒に出る。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["soft", "brisk"],
  compare: { off: "一体で止まる", on: "先端が遅れて揺れ戻る" },
  values: ["±40° · 0.4s と 3.4s に振る", "f 1.1 Hz · 節ごとに −5%", "ζ 1.0 → 0.35(5 節)", "遅れ 0.06s / 節"],
  related: ["spring-settle", "squash-stretch", "bounce-decay", "wind-sway"]
};
export default meta;
