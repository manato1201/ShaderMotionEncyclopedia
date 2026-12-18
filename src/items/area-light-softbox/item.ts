/* 面光源(ソフトボックス)の柔らかい光 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "area-light-softbox",
  cat: "shader-light",
  kind: "shader",
  order: 50,
  title: "面光源(ソフトボックス)の柔らかい光",
  aka: ["Area Light", "ソフトボックス", "LTC"],
  summary: "光る矩形の面から来る光を、最も近い点と立体角の近似で積分する。面が大きいほどハイライトは長く伸びる。このデモは影の柔らかさは扱わない。",
  loop: 8,
  uses: ["product", "film", "game"],
  impressions: ["soft", "calm"],
  compare: { off: "中心の点光源", on: "矩形面光源の近似" },
  values: ["面 1.8 × 1.1", "intensity 2.2", "立体角 ≒ 面積·max(lp.z,0) / (d²+面積·0.25)", "ソフトボックス 左右 ±0.5 / 8s"],
  related: ["point-light-falloff", "spot-light-cone", "ggx-specular", "ibl-environment-map"]
};
export default meta;
