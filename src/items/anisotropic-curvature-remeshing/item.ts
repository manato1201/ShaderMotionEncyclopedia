/* 異方性リメッシュ(曲率方向) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "anisotropic-curvature-remeshing",
  cat: "geometryproc",
  kind: "shader",
  order: 2090,
  title: "異方性リメッシュ(曲率方向)",
  aka: ["Anisotropic Remeshing"],
  summary: "主曲率の大きさと方向に合わせて三角形を伸ばし、曲がりの強い方向だけ細かく割る。デモでは稜線に沿って細長い三角形が並び、平らな所は大きな三角形のままになる様子として見せる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "一様な三角形の網", on: "曲率に沿って伸びた三角形" },
  values: ["loop 8s", "count 72 · freq 11", "cycles 1 / loop · amp 0.18", "#2ec4b6 → #f4f1de → #e07a5f"],
};
export default meta;
