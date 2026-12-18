/* 切り返しで会話を組み立てる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shot-reverse-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 320,
  title: "切り返しで会話を組み立てる",
  aka: ["ショット・リバースショット"],
  summary: "話す側と聞く側を肩越しに交互に映すと、視線の向きが互いを指し合い、会話の主導権や反応が読める。映画・ドラマの会話シーンの基本文法。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "引きの固定画", on: "肩越しに切り返す会話" },
  values: ["loop 6s", "4 ショット", "1.5 秒ごとに切り返し"],
};
export default meta;
