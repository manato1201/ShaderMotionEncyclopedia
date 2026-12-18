/* 押した瞬間の反応(即時フィードバック) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "immediate-feedback-latency",
  cat: "motion-ui",
  kind: "motion",
  order: 200,
  title: "押した瞬間の反応(即時フィードバック)",
  aka: ["Immediate Feedback Latency"],
  summary: "処理に時間がかかっても、押した瞬間に小さな反応が返れば操作が届いたと分かる。デモは送信ボタンで、即時の受理反応と完了通知を分ける様子を見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "完了まで無反応", on: "受理は即時・完了は後段" },
  values: ["loop 6s", "処理 3.0 秒", "最初の反応 16 ms"],
};
export default meta;
