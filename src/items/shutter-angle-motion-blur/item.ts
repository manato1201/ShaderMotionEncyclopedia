/* シャッター角とモーションブラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shutter-angle-motion-blur",
  cat: "motion-special",
  kind: "motion",
  order: 140,
  title: "シャッター角とモーションブラー",
  aka: ["Shutter Angle"],
  summary: "露光が長いほど、動く物はその間に進んだ分だけ伸びて写る。疾走する車が後方へ伸びるのは、シャッター角が大きいため。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["bold", "explanatory"],
  compare: { off: "瞬間露光で像が止まる", on: "露光の長さだけ像が伸びる" },
  values: ["loop 4s", "24fps・シャッター角 270°", "露光 1/32s"],
};
export default meta;
