/* 菱形ワイプ(菱形が広がる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "diamond-wipe-transition",
  cat: "transition",
  kind: "motion",
  order: 1040,
  title: "菱形ワイプ(菱形が広がる)",
  aka: ["Diamond Wipe", "菱形ワイプ"],
  summary: "次の場面が菱形の内側から広がって入れ替わるつなぎ方。円より角が効いて画面の縦横の軸が強調されるので、図形的な画面やレトロな演出に合う。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "菱形の内側から次の場面を広げる" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "菱形の距離 = (0.9|x| + |y − 0.05|) / 1.95(NDC、中心は y=0.05)",
    "しきい値は pe。下の隅で距離がちょうど 1 になり、遷移の終わりに届く",
    "縁に細い発光線、ease inOutCubic",
  ],
  related: ["circle-wipe-transition", "clock-wipe-transition", "plane-wipe"],
};
export default meta;
