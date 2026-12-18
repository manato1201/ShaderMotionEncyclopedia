/* 地形の斜面ブレンド — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "terrain-slope-blend",
  cat: "shader-weather",
  kind: "shader",
  order: 1010,
  title: "地形の斜面ブレンド",
  aka: ["Slope Blend", "斜面マスク", "Terrain Slope"],
  summary:
    "地形の法線から斜面の急さを測り、緩い所は草、急な崖は岩肌に塗り分ける。境界はノイズで崩して直線にしない。地形マテリアルの基本で、1 枚のマスクで景色が決まる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "崖まで草で覆われる", on: "急な斜面だけ岩肌になる" },
  values: [
    "loop 6s",
    "slope しきい値 0.36(-0.10/+0.12)",
    "境界の崩し breakup 0.55",
    "松 90 本 · 岩 26 個",
  ],
  related: ["terrain-altitude-blend", "fbm-terrain-height", "ridged-mountains", "triplanar-mapping"],
};
export default meta;
