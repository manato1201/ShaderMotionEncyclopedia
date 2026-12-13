/* 時計ワイプ(針のように掃く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "clock-wipe-transition",
  cat: "transition",
  kind: "motion",
  order: 1050,
  title: "時計ワイプ(針のように掃く)",
  aka: ["Clock Wipe", "時計ワイプ", "放射ワイプ"],
  summary: "画面中央から伸びる境界が時計の針のように回り、掃かれた側から次の場面が現れるつなぎ方。回転の向きが時間の進みをそのまま表すので、時間経過の省略に強い。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "針の境界を回して掃く" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "境界の角度 = pe × 360°(上から時計回り)",
    "中心は画面中央(NDC 0, 0)",
    "針と真上の継ぎ目に発光線、ease inOutCubic",
  ],
  related: ["circle-wipe-transition", "diamond-wipe-transition", "spin-transition"],
};
export default meta;
