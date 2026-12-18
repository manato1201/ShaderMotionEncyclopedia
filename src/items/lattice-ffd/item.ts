/* 格子変形(FFD) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lattice-ffd",
  cat: "motion-blend",
  kind: "motion",
  order: 180,
  title: "格子変形(FFD)",
  aka: ["Lattice FFD", "FFD", "ラティス"],
  summary: "形を囲む格子の制御点を動かし、その内側の頂点を三線形補間の重みで追従させる変形。格子の上側の点をずらすと箱全体が滑らかに歪み、元の形の細部は保たれたまま姿勢だけが変わる。",
  loop: 6,
  uses: ["film", "product", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "箱全体を横へ滑らせる", on: "格子の上側に引かれて歪む" },
  values: ["制御点 2 × 2 × 2 の三線形補間", "上の点のずれ 最大 約 0.7", "箱 1.4 の立方体 · 36 分割", "a = sin(2πt/6)"],
  related: ["bend-deform", "shear-deform", "magnet-attract-vertex"]
};
export default meta;
