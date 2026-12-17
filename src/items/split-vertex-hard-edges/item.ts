/* 頂点分割による硬い稜線 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "split-vertex-hard-edges",
  cat: "geometryproc",
  kind: "shader",
  order: 2120,
  title: "頂点分割による硬い稜線",
  aka: ["Split Normals / Hard Edges"],
  summary: "稜線を挟む面で頂点を複製して別々の法線を持たせ、滑らかな面と鋭い折り目を両立させる。デモでは丸い面の中に、法線の切れた鋭い稜線が一本立つ様子として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["calm", "dreamy"],
  compare: { off: "全体が滑らかな陰影", on: "稜線だけ鋭く切れた陰影" },
  values: ["loop 5s", "count 93 · freq 14", "cycles 4 / loop · amp 0.33", "#ef476f → #ffd166 → #06d6a0"],
};
export default meta;
