/* クレーンで見せる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "crane-reveal",
  cat: "motion-camera",
  kind: "motion",
  order: 40,
  title: "クレーンで見せる(上がって全体を明かす)",
  aka: ["Crane Up", "Crane Reveal", "ジブアップ", "ペデスタル"],
  summary: "カメラの高さを上げながら、見る点を手前の遮る物から奥の主役へ移す。高さと俯角が同時に変わるので、遮っていた物の天端が画面の下へ沈み、隠れていた場面が一気に広がる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["immersive", "bold"],
  compare: { off: "高さはそのまま(ティルトだけ)", on: "上がりながら俯く" },
  values: [
    "高さ 1.05 → 5.40",
    "俯角 −3.1° → 39.8°",
    "上がる 3s · 戻る 3s",
    "ease inOutCubic",
    "壁の高さ 2.2",
  ],
  related: ["dolly-zoom", "rack-focus", "handheld-shake", "light-reveal"]
};
export default meta;
