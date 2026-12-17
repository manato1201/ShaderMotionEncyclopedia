/* 即時応答と完了通知の分離 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "immediate-feedback-latency",
  cat: "uimotion",
  kind: "motion",
  order: 2030,
  title: "即時応答と完了通知の分離",
  aka: ["Immediate Feedback Latency"],
  summary: "押した瞬間に小さな反応が返れば、処理に時間がかかっても操作が届いたと分かる。デモでは放射の開閉を即時の反応の模式として見せ、完了の通知は別段の考え方として示す。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["soft", "explanatory"],
  compare: { off: "完了まで無反応", on: "受理は即時、完了は後段" },
  values: ["loop 6s", "count 26 · freq 5", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
