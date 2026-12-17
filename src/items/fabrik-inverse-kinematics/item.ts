/* FABRIKの分岐鎖・複数末端への拡張 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fabrik-inverse-kinematics",
  cat: "deform",
  kind: "shader",
  order: 2230,
  title: "FABRIKの分岐鎖・複数末端への拡張",
  aka: ["FABRIK for Branched Chains"],
  summary: "分岐点で複数の鎖の要求位置を平均し、前向き・後ろ向きの配置を繰り返して複数末端を同時に目標へ寄せる。デモでは胴から分かれた両腕が、骨の長さを保ちながらそれぞれの目標へ伸びる様子として見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "片方の末端だけ合う姿勢", on: "複数末端が同時に合う姿勢" },
  values: ["loop 4s", "count 31 · freq 14", "cycles 2 / loop · amp 0.23", "#4361ee → #b8f1cc → #f72585"],
};
export default meta;
