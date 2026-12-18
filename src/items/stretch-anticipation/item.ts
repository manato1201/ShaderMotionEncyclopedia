/* 予備動作と伸縮(ためて跳ぶ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stretch-anticipation",
  cat: "motion-character",
  kind: "motion",
  order: 300,
  title: "予備動作と伸縮(ためて跳ぶ)",
  aka: ["Anticipation", "Squash and Stretch", "ため"],
  summary: "跳ぶ前に逆向きへ沈み込み、跳んでいる間は進行方向へ伸び、着地で潰れる一連の形の変化。次に何が起きるか予告され、力の大きさも伝わる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["bold", "brisk"],
  compare: { off: "ためも伸縮もなしで跳ぶ", on: "ためて、伸びて、潰れる" },
  values: ["ため 0.6s · 縦 0.72 倍", "跳躍 1.2s · 高さ 1.1", "伸び 縦 1.25 倍", "着地 縦 0.7 倍 → 戻る"],
  related: ["squash-stretch", "accelerate-move", "back-ease-move", "walk-cycle-bob"]
};
export default meta;
