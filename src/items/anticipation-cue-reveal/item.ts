/* 予告サイン付きのカード出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anticipation-cue-reveal",
  cat: "motion-ui",
  kind: "motion",
  order: 10,
  title: "予告サイン付きのカード出現",
  aka: ["Anticipation Cue Reveal"],
  summary: "新しい要素が現れる場所に小さな予告を先に出すと、視線が先に集まって出現を見逃しにくくなる。予告と出現の間隔が驚きと分かりやすさの釣り合いを決める。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "予告なく突然現れる", on: "視線が先に集まってから現れる" },
  values: ["loop 8s", "予告 0.30〜0.48", "出現 0.50〜0.62"],
};
export default meta;
