/* 共通要素遷移(写真カードがそのまま拡大) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shared-element-continuity",
  cat: "motion-ui",
  kind: "motion",
  order: 390,
  title: "共通要素遷移(写真カードがそのまま拡大)",
  aka: ["Shared Element Continuity"],
  summary: "画面が替わっても同じ要素が位置と大きさを変えながら残ると、利用者は対応関係を見失わない。一覧の写真カードが詳細画面の大きな写真へ移動・拡大する様子と、消えて現れる場合を比べる。",
  loop: 4,
  uses: ["ui"],
  impressions: ["explanatory", "calm"],
  compare: { off: "消えて別の場所に現れる", on: "同じ写真が移動して大きくなる" },
  values: ["loop 4s", "遷移 1.2s", "写真の幅 0.78→2.02", "往復でループ"],
};
export default meta;
