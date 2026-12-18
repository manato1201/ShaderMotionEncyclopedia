/* ローアングル(見上げて大きく) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "low-angle-hero",
  cat: "motion-camera",
  kind: "motion",
  order: 190,
  title: "ローアングル(見上げて大きく)",
  aka: ["Low Angle", "あおり"],
  summary: "カメラを被写体の足元近くまで下げ、見上げる角度で撮る。頭が背景の高い位置に来て、被写体が実際より大きく、力強く見える。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["bold", "tense"],
  compare: { off: "目の高さから見る", on: "ローアングル(高さ 0.28)" },
  values: ["カメラ高さ 0.55 → 0.28", "仰角 約 21° → 29°", "前後 z 3.8 → 3.1", "FOV 42°"],
  related: ["high-angle-overview", "top-down-shot", "pedestal-up-down", "wide-angle-distortion"]
};
export default meta;
