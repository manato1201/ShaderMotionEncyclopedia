/* 引いて見せる(プルバック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pull-back-reveal",
  cat: "motion-camera",
  kind: "motion",
  order: 250,
  title: "引いて見せる(プルバック)",
  aka: ["Pull Back", "ドリーアウトで全景へ"],
  summary: "被写体の近くからカメラを後ろへ引き、隠れていた周囲の柱や門を画面に入れていく。寄りで始めて空間の広さを見せる、場面の転換に使う動き。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["immersive", "bold"],
  compare: { off: "ズームアウトだけ", on: "プルバック(カメラが引く)" },
  values: ["前後 z 2.2 → 6.0", "高さ 1.45 → 2.6", "FOV 40° 一定", "off FOV 40° → 78°"],
  related: ["push-in-slow", "crane-reveal", "high-angle-overview", "dolly-zoom"]
};
export default meta;
