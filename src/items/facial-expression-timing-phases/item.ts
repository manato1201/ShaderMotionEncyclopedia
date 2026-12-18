/* 表情の立ち上がりと消え方(演技のタイミング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "facial-expression-timing-phases",
  cat: "motion-character",
  kind: "motion",
  order: 100,
  title: "表情の立ち上がりと消え方(演技のタイミング)",
  aka: ["Expression Timing", "表情"],
  summary: "驚きから笑顔へ移る表情は、眉・目・口が少しずつずれて動くと演技らしく見える。大きな顔のバストで、onでは眉が先に上がり口が遅れて開いてゆっくり戻り、offでは表情が瞬時に切り替わって人形のように見える。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "表情が瞬時に切り替わる", on: "部位ごとにずれて表情が移る" },
  values: ["loop 10s", "眉→目 0.4s・口まで 0.9s", "瞬き 2回"],
};
export default meta;
