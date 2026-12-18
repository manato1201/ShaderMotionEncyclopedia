/* エイムオフセット — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "aim-offset",
  cat: "motion-blend",
  kind: "motion",
  order: 30,
  title: "エイムオフセット",
  aka: ["Aim Offset", "照準ブレンド", "上半身の向き"],
  summary:
    "脚と腰の向きを固定したまま、上半身だけをヨーとピッチで回して照準を合わせる。移動する標的を銃口が追い続け、下半身は構えたままなので射撃姿勢のブレンドとして読める。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "上半身は正面固定(標的を外す)", on: "上半身だけで標的を追う" },
  values: [
    "loop 8s",
    "ヨー 約±34°",
    "ピッチ 約−4°〜+20°",
    "標的の周回 1 周/loop",
    "下半身は固定",
  ],
};
export default meta;
