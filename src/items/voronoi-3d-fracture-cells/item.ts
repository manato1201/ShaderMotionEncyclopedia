/* ボロノイ破砕(石像が割れる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "voronoi-3d-fracture-cells",
  cat: "motion-physics",
  kind: "motion",
  order: 400,
  title: "ボロノイ破砕(石像が割れる)",
  aka: ["3D Voronoi Fracture"],
  summary: "立体の内部に種点を置き、最も近い種点の領域で切り分けて破片を作るのがボロノイ破砕。デモは種点配置を模した格子状の破片30個で、石像に鉄球が当たると割れて飛び散る様子を見せる。",
  loop: 4,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "割れない一つの塊", on: "種点ごとの破片へ割れる" },
  values: ["loop 4s", "chunks 30", "impact 0.75s"],
};
export default meta;
