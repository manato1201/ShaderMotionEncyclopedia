/* リングウェーブ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "ring-wave",
  cat: "motion-physics",
  kind: "motion",
  order: 260,
  title: "リングウェーブ",
  aka: ["Ring Wave", "衝撃波リング", "波紋リング"],
  summary: "衝撃の中心から輪が広がって消えるリングウェーブ。半径が増えるにつれて輪を薄く淡くし、複数の輪を時間差で重ねると、地面を伝わる衝撃や魔法の波紋になる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "brisk"],
  compare: { off: "止まった1つの輪", on: "広がって消える輪の連なり" },
  values: ["loop 6s · 周期2s", "最大半径 2.7", "輪 6本を時間差で重ねる", "粒子 120個が外へ飛ぶ"],
  related: ["water-ripple-rings", "explosion-debris"],
};
export default meta;
