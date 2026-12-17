/* フォーカスの連続性 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "focus-continuity-transition",
  cat: "uimotion",
  kind: "motion",
  order: 2240,
  title: "フォーカスの連続性",
  aka: ["Focus Continuity"],
  summary: "開いたらその中身へ、閉じたら元の場所へ焦点が戻れば、操作の現在地が常に分かる。デモでは焦点になぞらえた要素が経路を辿って移る様子として見せる。",
  loop: 8,
  uses: ["ui", "game"],
  impressions: ["tense", "explanatory"],
  compare: { off: "遷移後に焦点が先頭へ飛ぶ", on: "焦点が開閉に沿って往復" },
  values: ["loop 8s", "count 29 · freq 14", "cycles 4 / loop · amp 0.53", "#9d174d → #f9a8d4 → #60a5fa"],
};
export default meta;
