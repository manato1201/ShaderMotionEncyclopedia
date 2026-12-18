/* クレーンショット — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "crane-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 50,
  title: "クレーンショット",
  aka: ["Crane Shot", "クレーン撮影", "ジブショット"],
  summary:
    "カメラをクレーンの腕に載せて、低い位置から弧を描いて高く上がりながら被写体を回り込む。高さと角度が同時に変わり、手前の屋上から街全体へ視界が開ける撮影の動きになる。",
  loop: 10,
  uses: ["film", "game", "product"],
  impressions: ["immersive", "bold"],
  compare: { off: "低い位置で固定", on: "弧を描いて上がるクレーン" },
  values: [
    "loop 10s",
    "高さ 1.3→5.2m",
    "回り込み −32°→+32°",
    "半径 6.8→8.0",
    "ease inOutCubic",
  ],
};
export default meta;
