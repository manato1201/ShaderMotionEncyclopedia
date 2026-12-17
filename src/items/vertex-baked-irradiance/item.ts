/* 頂点焼き込み放射照度 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vertex-baked-irradiance",
  cat: "lighting",
  kind: "shader",
  order: 2760,
  title: "頂点焼き込み放射照度",
  aka: ["Vertex-Baked Irradiance"],
  summary: "頂点密度が高い形状ではテクスチャなしで間接光を持て、UVの継ぎ目も避けられる。デモでは頂点の明るさが面の中で混ざる様子として見せる。",
  loop: 4,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "間接光を持たない頂点", on: "頂点色で受ける間接光" },
  values: ["loop 4s", "count 64 · freq 7", "cycles 2 / loop · amp 0.57", "#cdb4db → #3a0ca3 → #ffc8dd"],
};
export default meta;
