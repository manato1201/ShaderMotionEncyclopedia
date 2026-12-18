/* マッチカット(形を合わせてつなぐ) — 一覧・検索・カードに出す項目 */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "match-cut",
  cat: "motion-special",
  kind: "motion",
  order: 90,
  title: "マッチカット(形を合わせてつなぐ)",
  aka: ["Match Cut", "形の一致でつなぐ"],
  summary: "前のカットと次のカットで、主役の形・位置・大きさ・動きをそろえて切り替える。背景が入れ替わっても、目が同じ物として追い続けるので、場所や時間が跳んでもつながって見える。",
  loop: 6,
  uses: ["film", "game", "ui"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "切り替える(形も位置もずれる)", on: "似た形でつなぐ" },
  values: ["切り替え 3.0s", "輪の半径 0.55", "回転 60°/s(切り替えをまたいで継続)", "位置 (0, 1.5)・大きさは両カットで同一"],
  related: ["plane-wipe", "iris-wipe", "slide-push", "flip-card"]
};
export default meta;
