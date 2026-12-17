/* 三次元ボロノイ破砕 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "voronoi-3d-fracture-cells",
  cat: "geometryproc",
  kind: "shader",
  order: 2210,
  title: "三次元ボロノイ破砕",
  aka: ["3D Voronoi Fracture"],
  summary: "立体内部に種点を置き、各点に最も近い種点の領域で切り分けて破片のセルを作る。デモでは一つの塊が種点ごとの多面体セルへ割れていく様子として見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "割れていない一つの塊", on: "種点ごとに切り分けられた破片" },
  values: ["loop 4s", "count 76 · freq 9", "cycles 1 / loop · amp 0.38", "#118ab2 → #073b4c → #ffd166"],
};
export default meta;
