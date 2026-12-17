/* 仮現運動の対応付け — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "apparent-motion-correspondence",
  cat: "array",
  kind: "motion",
  order: 2160,
  title: "仮現運動の対応付け",
  aka: ["Apparent Motion Correspondence"],
  summary: "静止した点の点滅でも、距離と時刻の条件が合えば一つの点が移動したように見える。デモでは点滅する二群の間で動きが行き来して見える様子として見せる。",
  loop: 4,
  uses: ["ui", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "点滅が別々に見える", on: "点が移動して見える" },
  values: ["loop 4s", "count 24 · freq 3", "cycles 1 / loop · amp 0.2", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
