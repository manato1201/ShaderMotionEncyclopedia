/* 水中の光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "underwater-light",
  cat: "shader-weather",
  kind: "shader",
  order: 390,
  title: "水中の光",
  aka: ["Underwater Light", "水中光芒", "ゴッドレイ(水中)"],
  summary:
    "水面から差し込む光の柱を斜めの帯の重なりで描き、底の砂地には揺れる光の網目(コースティクス)を重ねる。深さで青緑に沈むグラデーションと合わせると、潜ったときの静かな明るさになる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["calm", "immersive"],
  compare: { off: "光の柱のない濁った青", on: "斜めに差す光の柱と底の光の網目" },
  values: [
    "loop 8s",
    "光の柱 rayIntensity 1.1 · 帯 7 本",
    "コースティクス caustic 0.9",
    "深さグラデーション 上 #2e8fa3 → 下 #06384a",
    "泡 24 個 · 魚 3 匹",
  ],
  related: ["water-caustics", "god-rays-occlusion-radial"],
};
export default meta;
