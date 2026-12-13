/* 回転板(裏返して替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rotate-through-transition",
  cat: "transition",
  kind: "motion",
  order: 1100,
  title: "回転板(裏返して替わる)",
  aka: ["Rotate Through", "カードフリップ", "裏返し"],
  summary: "場面を貼った板が縦軸で回転し、真横を向いて細くなった瞬間に裏側の次の場面が現れるつなぎ方。カードを裏返す比喩で、表と裏の対比を見せるのに向く。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "板を裏返して次の場面を出す" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "板 3.2 × 2.0、回転 0°→180°",
    "入れ替えは真横の 3.0s / 8.0s",
    "ease inOutCubic",
  ],
  related: ["spin-transition", "fold-transition", "page-curl-turn"],
};
export default meta;
