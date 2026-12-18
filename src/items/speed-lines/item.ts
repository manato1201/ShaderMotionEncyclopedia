/* スピードライン — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "speed-lines",
  cat: "motion-physics",
  kind: "motion",
  order: 350,
  title: "スピードライン",
  aka: ["Speed Lines", "集中線", "速度線"],
  summary:
    "走る人物の周囲を、放射状に伸びた線が後方へ高速で流れていく。背景の柱も速く流れ、線の長さと密度で速度感が増幅される、アニメやゲームの疾走演出になる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["brisk", "bold", "tense"],
  compare: { off: "線なしで走る", on: "放射状の線が流れる疾走" },
  values: [
    "loop 6s",
    "線 90 本",
    "速度 42km/h 相当",
    "線の長さ 0.6〜1.6",
    "歩調 3 歩/秒",
  ],
};
export default meta;
