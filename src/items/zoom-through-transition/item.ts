/* くぐり抜けズーム(輪を通って替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "zoom-through-transition",
  cat: "motion-camera",
  kind: "motion",
  order: 400,
  title: "くぐり抜けズーム(輪を通って替わる)",
  aka: ["Zoom Through", "ポータルズーム", "くぐり抜け"],
  summary: "カメラが輪や門をくぐり抜け、その向こうに次の場面が広がるつなぎ方。移動の勢いが場面の境界を消すので、世界同士が地続きに感じられる。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "輪をくぐって次の場面へ出る" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "カメラ z 4.8 → -3.4、輪は z=0",
    "入れ替えは輪の面を過ぎる 3.0s / 8.0s",
    "画角 38°→56°→38°",
  ],
  related: ["push-zoom-transition", "portal-push", "dolly-zoom"]
};
export default meta;
