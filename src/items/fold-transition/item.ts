/* 折りたたみ(屏風のように畳む) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fold-transition",
  cat: "transition",
  kind: "motion",
  order: 1070,
  title: "折りたたみ(屏風のように畳む)",
  aka: ["Fold Transition", "アコーディオン", "屏風折り"],
  summary: "前の場面が屏風のようにジグザグに折り畳まれて端へ寄り、次の場面が現れるつなぎ方。面が角度を持って光を受けるので、平らな画面の切り替えに立体感が足される。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "屏風のように畳んで寄せる" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "帯 6 枚、各幅 0.57(全体 3.4 × 2.2)",
    "折れ角は最大 72°",
    "ease inOutCubic",
  ],
  related: ["page-curl-turn", "rotate-through-transition", "plane-wipe"],
};
export default meta;
