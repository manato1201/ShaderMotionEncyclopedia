/* 地形の高度ブレンド — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "terrain-altitude-blend",
  cat: "shader-weather",
  kind: "shader",
  order: 1020,
  title: "地形の高度ブレンド",
  aka: ["Altitude Blend", "高さで塗り分け", "Height Blend", "雪線"],
  summary:
    "ワールドの高さで地形を塗り分ける。湖畔の砂、草原、森の濃緑、岩、雪線より上の雪。境界はノイズで揺らして等高線の直線を消し、雪は急斜面では岩に譲る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "calm"],
  compare: { off: "頂上まで同じ草色", on: "砂・草・森・岩・雪の帯" },
  values: [
    "loop 6s",
    "雪線 snowline 2.70m",
    "境界の揺らぎ wobble 0.6",
    "松 70 本 · 雪粒 260 個",
  ],
  related: ["terrain-slope-blend", "snow-on-top", "snow-accumulation", "ridged-mountains"],
};
export default meta;
