/* 球面ガウスによる環境光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spherical-gaussian-env",
  cat: "lighting",
  kind: "shader",
  order: 2640,
  title: "球面ガウスによる環境光",
  aka: ["Spherical Gaussian Lighting"],
  summary: "鋭い光源を含む環境は球面ガウスの山で表すと、拡散や鏡面との積を解析的に近似できる。デモでは球面上の山の重なりが明るさになる様子として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "滑らかな基底だけの環境光", on: "鋭い山を持つ環境光" },
  values: ["loop 8s", "count 60 · freq 3", "cycles 2 / loop · amp 0.53", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
