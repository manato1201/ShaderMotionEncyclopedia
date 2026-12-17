/* 共通要素の連続性(同じ物として運ぶ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shared-element-continuity",
  cat: "uimotion",
  kind: "motion",
  order: 2010,
  title: "共通要素の連続性(同じ物として運ぶ)",
  aka: ["Shared Element Continuity"],
  summary: "画面が替わっても同じ要素が位置と大きさを変えながら残るため、利用者は対応関係を見失わない。デモでは主体が途切れず移動する様子として見せる。",
  loop: 4,
  uses: ["ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "消えて別の場所に現れる", on: "同じ要素が移動して残る" },
  values: ["loop 4s", "count 12 · freq 3", "cycles 1 / loop · amp 0.18", "#2563eb → #93c5fd → #f59e0b"],
};
export default meta;
