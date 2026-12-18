/* カウンターアニメーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "counter-animation",
  cat: "motion-ui",
  kind: "motion",
  order: 80,
  title: "カウンターアニメーション",
  aka: ["Counter Animation", "カウンター", "数値カウントアップ"],
  summary: "スコアや金額の数値を、目標値まで数え上げながら表示する UI の動き。最初は速く、近づくほどゆっくりになるイージングと、桁が変わる瞬間の小さな跳ねで、増えた実感が出る。コインやバーと連動させると報酬感が強まる。",
  loop: 4,
  uses: ["ui", "game"],
  impressions: ["brisk", "bold"],
  compare: { off: "数値が一瞬で最終値になる", on: "数え上げて桁が跳ねる" },
  values: ["loop 4s · 0→1,280", "数え上げ 2.6s · easeOut", "桁の跳ね 1.18 倍", "コイン 12 枚が飛び込む", "バーも同じ進行で伸びる"],
  related: ["scale-pop-in", "elastic-overshoot-move", "steps-stop-motion"]
};
export default meta;
