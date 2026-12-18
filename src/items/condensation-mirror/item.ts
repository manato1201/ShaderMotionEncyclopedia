/* 鏡の結露 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "condensation-mirror",
  cat: "shader-weather",
  kind: "shader",
  order: 70,
  title: "鏡の結露",
  aka: ["Condensation", "結露", "曇った鏡", "水滴"],
  summary:
    "風呂上がりの鏡が白く曇り、水滴がついて、指で拭った跡だけ映り込みが戻る。曇りはノイズの濃淡で、水滴は格子ごとの小さな光で、拭き跡は動く帯で曇りを消して作る。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "拭きたての鏡", on: "曇って水滴のついた鏡" },
  values: [
    "loop 8s",
    "曇り fogAmt 0.85",
    "水滴 dropAmt 0.70",
    "拭き跡の帯 半幅 0.07〜0.16 · 左右に往復",
    "映り込み 窓と人影",
  ],
  related: ["refraction-glass", "particle-rain"],
};
export default meta;
