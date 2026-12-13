/* カードの裏返し — 一覧・検索・カードに出す項目 */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "flip-card", cat: "transition", kind: "motion", order: 130,
  title: "カードの裏返し",
  aka: ["Flip Card", "フリップ"],
  summary: "板を縦軸で裏返して、表と裏を入れ替える。90° の所では板が線になって中身が見えないので、その瞬間に差し替える材料も隠せる。",
  loop: 6, uses: ["ui", "game", "product"], impressions: ["brisk", "soft"],
  compare: { off: "切り替える", on: "裏返して表と裏が入れ替わる" },
  values: ["回転 180° × 2(1.2s ずつ)", "90° で面が入れ替わる", "カード 2.2 × 3.0", "ease smoothstep"],
  related: ["cube-rotate", "match-cut", "slide-push"],
};
export default meta;
