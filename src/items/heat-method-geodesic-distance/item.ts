/* 熱拡散法による測地距離 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "heat-method-geodesic-distance",
  cat: "geometryproc",
  kind: "shader",
  order: 2270,
  title: "熱拡散法による測地距離",
  aka: ["Heat Method Geodesics"],
  summary: "表面上で短時間だけ熱を拡散させ、その勾配の向きからポアソン方程式を解いて測地距離を求める。デモでは熱が表面を伝わるように等距離の輪が形に沿って広がる様子として見せる。",
  loop: 5,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "直線距離の等高線", on: "表面に沿う等距離線" },
  values: ["loop 5s", "count 38 · freq 15", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;
