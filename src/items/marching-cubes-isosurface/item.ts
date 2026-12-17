/* マーチングキューブス(等値面抽出) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "marching-cubes-isosurface",
  cat: "geometryproc",
  kind: "shader",
  order: 2170,
  title: "マーチングキューブス(等値面抽出)",
  aka: ["Marching Cubes"],
  summary: "距離場などのスカラー場を格子で標本化し、等値面がセルを横切る辺へ頂点を置いて三角形化する。デモでは格子セルを等値面が横切るたびに三角形が生まれ、立体が組み上がる様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "場の値だけの格子", on: "抽出された等値面メッシュ" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;
