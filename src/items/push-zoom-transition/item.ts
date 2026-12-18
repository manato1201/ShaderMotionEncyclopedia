/* 押し込みズーム(寄って替わる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "push-zoom-transition",
  cat: "motion-camera",
  kind: "motion",
  order: 270,
  title: "押し込みズーム(寄って替わる)",
  aka: ["Push Zoom", "パンチイン", "急接近ズーム"],
  summary: "カメラが主役へ一気に寄って画面を埋め、その勢いの頂点で場面を替えて引き戻すつなぎ方。寄りの圧力が合図になるので、驚きや強調の切り替えに向く。",
  loop: 10,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "カットで切り替える", on: "一気に寄って入れ替え、引き戻す" },
  values: [
    "遷移 2.0s × 2 回 / ループ 10s",
    "カメラ z 5.0 → 1.1 → 5.0",
    "入れ替え 3.0s / 8.0s(最接近)",
    "画角 38°→55°→38°",
  ],
  related: ["zoom-through-transition", "spin-transition", "dolly-zoom"]
};
export default meta;
