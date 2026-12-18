/* 垂れる布の曲げ拘束 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "cloth-bending-vs-stretch-constraints",
  cat: "motion-physics",
  kind: "motion",
  order: 70,
  title: "垂れる布の曲げ拘束",
  aka: ["Cloth Bending Constraints"],
  summary: "布シミュレーションでは伸縮の拘束に加えて曲げの拘束があると、折れ目がなめらかになって自然に垂れる。デモは竿から垂れるカーテンで、曲げ拘束の有無を比べる。",
  loop: 8,
  uses: ["game", "diagram"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "曲げ拘束なし・鋭く折れる", on: "曲げ拘束あり・なめらかに垂れる" },
  values: ["loop 8s", "折れ目振幅 on 0.17 m / off 0.24 m"],
};
export default meta;
