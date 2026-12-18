/* スプライン沿いの配置 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spline-object-scatter",
  cat: "shader-procedural",
  kind: "shader",
  order: 1050,
  title: "スプライン沿いの配置",
  aka: ["Spline Scatter", "カーブ沿い配置", "Fence Along Path"],
  summary:
    "道のカーブに沿って柵とランタンを等間隔に置く。弧長で刻み、接線で向きを合わせ、横にずらして道の外に出す。パラメータ等分だと曲がりで詰まる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "曲がりで詰まり、道の真ん中に立つ", on: "弧長で等間隔・道の脇に並ぶ" },
  values: [
    "loop 6s",
    "柵柱 30 本 · 間隔約 1.1m",
    "横ずれ ±0.88m(ランタン ±0.95m)",
    "荷車は弧長で等速",
  ],
  related: ["terrain-detail-scatter", "catmull-rom-spline", "path-follow-curve", "debris-scatter"],
};
export default meta;
