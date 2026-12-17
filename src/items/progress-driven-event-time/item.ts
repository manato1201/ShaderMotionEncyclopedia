/* 進捗駆動時間(時刻でなく量で進める) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "progress-driven-event-time",
  cat: "interpolation",
  kind: "motion",
  order: 2500,
  title: "進捗駆動時間(時刻でなく量で進める)",
  aka: ["Progress-Driven Time"],
  summary: "進捗で駆動すると、止まれば動きも止まり、速く進めば動きも速くなって出来事と同期する。デモでは進んだ量に応じて進む要素の並びとして見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "秒数で勝手に進む", on: "進捗に応じて進む" },
  values: ["loop 4s", "count 83 · freq 11", "cycles 1 / loop · amp 0.42", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
