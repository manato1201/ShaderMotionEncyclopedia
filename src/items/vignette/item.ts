/* 周辺減光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vignette",
  cat: "shader-post",
  kind: "shader",
  order: 480,
  title: "周辺減光",
  aka: ["Vignette", "ビネット"],
  summary: "画面の中心からの距離に応じて、縁へ向かって滑らかに暗くする。真ん中はそのままに、四隅だけを落とすことで、視線を中央へ集める。",
  loop: 6,
  uses: ["film", "game", "product"],
  impressions: ["calm", "immersive"],
  compare: { off: "なし", on: "縁へ向かって暗く" },
  values: ["loop 6s", "半径 0.55", "柔らかさ 0.45", "強さ 0.52〜0.65"],
  related: ["pixelate-mosaic", "bloom-threshold"]
};
export default meta;
