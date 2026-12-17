/* 役割によるイージングの意味付け — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "easing-semantics-by-role",
  cat: "uimotion",
  kind: "motion",
  order: 2070,
  title: "役割によるイージングの意味付け",
  aka: ["Easing Semantics"],
  summary: "同じ種類の変化には同じ速度の付け方を使うことで、動きの始まり方から何が起きるか予測できる。デモでは曲線上の速度変化を、役割ごとの速度の付け方の模式として見せる。",
  loop: 5,
  uses: ["ui", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "場面ごとに曲線がばらばら", on: "役割ごとに曲線が固定" },
  values: ["loop 5s", "count 54 · freq 9", "cycles 3 / loop · amp 0.48", "#166534 → #86efac → #f97316"],
};
export default meta;
