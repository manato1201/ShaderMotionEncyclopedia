/* 線形ブレンドスキニングの潰れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "linear-blend-skinning-collapse",
  cat: "deform",
  kind: "shader",
  order: 2010,
  title: "線形ブレンドスキニングの潰れ",
  aka: ["Linear Blend Skinning"],
  summary: "頂点を複数ボーンの変換行列の重み付き平均で動かすため、関節を大きく曲げると体積が潰れ、ねじるとキャンディラッパー現象が起きる。デモでは関節をねじると断面が細く潰れていく様子として見せる。",
  loop: 8,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "ねじれていない腕", on: "断面の潰れた腕" },
  values: ["loop 8s", "count 37 · freq 6", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
