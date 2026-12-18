/* 沈み込んで跳ねる腱の反跳(ジャンプ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tendon-elastic-recoil",
  cat: "motion-character",
  kind: "motion",
  order: 310,
  title: "沈み込んで跳ねる腱の反跳(ジャンプ)",
  aka: ["Elastic Energy Storage"],
  summary: "体はばねのように、沈み込みで蓄えた力を跳ね返りに使う。深く沈んで短く接地するほど高く跳べるのが、腱の弾性を活かした跳躍。デモは光るアキレス腱と前後の残像で、沈み込みから反跳までの流れを見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "浅い沈み込みで低く跳ぶ", on: "深く沈んで高く跳ねる" },
  values: ["loop 4s", "目盛り柱", "腰の高さ表示"],
};
export default meta;
