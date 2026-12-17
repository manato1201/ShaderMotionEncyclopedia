/* 位相の量子化と束ね — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "phase-quantization-bundling",
  cat: "array",
  kind: "motion",
  order: 2020,
  title: "位相の量子化と束ね",
  aka: ["Phase Quantization"],
  summary: "位相を段階に丸めると、なめらかな波が段々と切り替わる合唱のような動きになる。デモでは同じ段階の要素が一斉に跳ね、段階ごとに順番が進む様子として見せる。",
  loop: 5,
  uses: ["diagram", "ui"],
  impressions: ["calm", "explanatory"],
  compare: { off: "位相が連続してずれる", on: "段階ごとに一斉に動く" },
  values: ["loop 5s", "count 36 · freq 5", "cycles 2 / loop · amp 0.3", "#06d6a0 → #118ab2 → #ffd166"],
};
export default meta;
