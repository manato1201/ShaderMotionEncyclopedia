/* 黄金比の位相列 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "weyl-phase-sequence",
  cat: "array",
  kind: "motion",
  order: 2040,
  title: "黄金比の位相列",
  aka: ["Weyl Phase Sequence"],
  summary: "無理数の歩幅で位相を進めると、同じ位相に戻らず、少ない要素でも円周上に均等に散らばる。デモでは要素が追加されるたびに隙間を埋める位置へ位相が置かれる様子として見せる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "位相が固まって重なる", on: "隙間を埋めて散らばる" },
  values: ["loop 8s", "count 60 · freq 8", "cycles 3 / loop · amp 0.45", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
