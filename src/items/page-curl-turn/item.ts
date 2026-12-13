/* ページめくり(紙が捲れて替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "page-curl-turn",
  cat: "transition",
  kind: "motion",
  order: 1060,
  title: "ページめくり(紙が捲れて替わる)",
  aka: ["Page Curl", "ページカール", "めくり"],
  summary: "前の場面が紙のページのように右端から捲れ、裏側を見せながら次の場面を現すつなぎ方。本やアルバムの比喩がそのまま使えるので、記録や物語の章替えに向く。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "ページを捲って次の場面を出す" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "ページ 3.4 × 2.2、捲れの半径 0.35",
    "折り目は右端から左端へ移動",
    "ease inOutCubic",
  ],
  related: ["fold-transition", "rotate-through-transition", "plane-wipe"],
};
export default meta;
