/* しゃがみと起き上がり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "crouch-stand",
  cat: "motion-character",
  kind: "motion",
  order: 60,
  title: "しゃがみと起き上がり",
  aka: ["Crouch and Stand", "しゃがむ", "スクワット"],
  summary:
    "腰を落として膝を前に出し、上体を倒してしゃがみ、また起き上がる。足を床に固定したまま膝の位置を2ボーンIKで解くと、重心の移動まで含めた自然なしゃがみになる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "体ごと縮むだけ", on: "膝・腰を曲げてしゃがむ" },
  values: [
    "loop 6s",
    "腰の高さ 0.92→0.52",
    "太もも・すね 各 0.46",
    "上体の前傾 最大 33°",
  ],
  related: ["jump-arc", "two-bone-analytic-ik", "landing-impact-absorption"],
};
export default meta;
