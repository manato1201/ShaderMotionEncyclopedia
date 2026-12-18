/* ディテール法線の合成(粗い凹凸+細かい凹凸) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "detail-normal-blend",
  cat: "shader-light",
  kind: "shader",
  order: 190,
  title: "ディテール法線の合成(粗い凹凸+細かい凹凸)",
  aka: ["Detail Normal Blend", "Whiteout Blend", "法線合成"],
  summary: "大きなうねりの法線と、細かい粒の法線を別々に作って合成する。大きな形の陰影の上に細かい質感が重なる二段構えの表面になる。このデモには距離による細部フェードは入っていない。",
  loop: 8,
  uses: ["game", "product", "film"],
  impressions: ["calm", "explanatory"],
  compare: { off: "粗い法線だけ", on: "細かい法線を合成する" },
  values: ["detail strength 0.65", "detail scale 18", "粗い法線 scale 3", "合成 Whiteout"],
  related: ["bump-derivative", "roughness-variation", "triplanar-mapping"]
};
export default meta;
