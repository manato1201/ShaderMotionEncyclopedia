/* Voxel化(ボクセル化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "voxelization-mesh",
  cat: "shader-procedural",
  kind: "shader",
  order: 1340,
  title: "Voxel化(ボクセル化)",
  aka: ["Voxelization", "ボクセル", "立方体の集まり"],
  summary: "滑らかな立体を、格子の立方体(ボクセル)の集まりに置き換える。格子の中心が形の内側にあるセルだけを立方体で埋めると、輪郭が階段状のレトロな立体になる。",
  loop: 8,
  uses: ["game", "diagram", "product"],
  impressions: ["explanatory", "bold", "brisk"],
  compare: { off: "滑らかな静物", on: "立方体の集まりに置き換える" },
  values: ["格子 0.075 間隔", "立方体 約 1,700 個", "色は元の部位の色", "回転台 8s / 周"],
  related: ["retopology-quad-edge-flow", "split-vertex-hard-edges", "voronoi-3d-fracture-cells"],
};
export default meta;
