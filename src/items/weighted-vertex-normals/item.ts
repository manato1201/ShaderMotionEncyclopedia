/* 頂点法線の重み付け(角度・面積) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "weighted-vertex-normals",
  cat: "geometryproc",
  kind: "shader",
  order: 2110,
  title: "頂点法線の重み付け(角度・面積)",
  aka: ["Weighted Vertex Normals"],
  summary: "隣接面の法線を、頂点での角度や面の面積で重み付けして平均し、滑らかな頂点法線を得る。デモでは同じ形でも重みの付け方で陰影の滑らかさが変わる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "単純平均の法線", on: "角度・面積で重み付けした法線" },
  values: ["loop 4s", "count 86 · freq 13", "cycles 3 / loop · amp 0.28", "#f2cc8f → #3d405b → #81b29a"],
};
export default meta;
