/* 予告の手がかりで視線を先に呼ぶ出現 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anticipation-cue-reveal",
  cat: "reveal",
  kind: "shader",
  order: 2140,
  title: "予告の手がかりで視線を先に呼ぶ出現",
  aka: ["Anticipation Cue Reveal"],
  summary: "視線は変化のある場所へ向かうため、小さな予告があるだけで出現の瞬間を見逃しにくくなる。予告と出現の間隔が、驚きと分かりやすさの釣り合いを決める。デモでは小さな予告の後に主部が現れる流れとして見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["dreamy", "soft"],
  compare: { off: "予告なく突然現れる主部", on: "視線が先に集まってから現れる主部" },
  values: ["loop 8s", "count 18 · freq 14", "cycles 2 / loop · amp 0.285", "#e76f51 → #2a9d8f → #f4a261"],
};
export default meta;
