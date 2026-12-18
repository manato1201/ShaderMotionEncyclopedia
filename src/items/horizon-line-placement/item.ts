/* 地平線は目の高さに置く — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "horizon-line-placement",
  cat: "motion-camera",
  kind: "motion",
  order: 130,
  title: "地平線は目の高さに置く",
  aka: ["Horizon Line", "アイレベル"],
  summary: "地平線(アイレベル)はカメラの目の高さと同じ高さに現れる。海辺でカメラが上下すると、人物や街灯の頭が線の上下どちらへ出るかで高さが読める。",
  loop: 8,
  uses: ["diagram", "film", "ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "目線の線なし", on: "目の高さに線を引く" },
  values: ["loop 8s", "eye 1.6m", "camera 0.5-2.7m"],
  
};
export default meta;
