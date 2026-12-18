/* 周辺減光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vignette",
  cat: "shader-post",
  kind: "shader",
  order: 480,
  title: "周辺減光",
  aka: ["Vignette", "ビネット"],
  summary: "画面の中心からの距離に応じて、縁へ向かって滑らかに暗くする。明るい風景では真ん中はそのままに四隅だけが落ち、視線が中央へ集まる。",
  loop: 6,
  uses: ["film", "game", "product"],
  impressions: ["calm", "immersive"],
  compare: { off: "なし(四隅まで明るい)", on: "明るい風景の四隅が暗く沈む" },
  values: ["loop 6s", "半径 0.45", "柔らかさ 0.4", "強さ 0.72〜0.8"],
  related: ["pixelate-mosaic", "bloom-threshold"]
};
export default meta;
