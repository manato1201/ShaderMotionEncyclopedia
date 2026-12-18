/* 肩越しの構図(オーバーショルダー) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "over-shoulder-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 210,
  title: "肩越しの構図(オーバーショルダー)",
  aka: ["Over the Shoulder", "肩越しショット"],
  summary: "手前の人物の肩と頭の後ろを画面の端に入れ、その向こうの相手を見る構図。二人の位置関係と、どちら側から見ているかが一枚で伝わる会話の基本形。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["immersive", "calm"],
  compare: { off: "肩を入れない単独の構図", on: "肩越し(手前に肩と頭)" },
  values: ["手前の人物まで約 1.9 → 1.4", "相手まで約 6.1 → 5.6", "FOV 36°", "ゆっくり寄る z 3.4 → 2.9"],
  related: ["pov-shot", "push-in-slow", "telephoto-compression", "handheld-shake"]
};
export default meta;
