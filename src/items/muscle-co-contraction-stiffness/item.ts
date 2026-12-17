/* 共収縮で関節を固める — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "muscle-co-contraction-stiffness",
  cat: "body",
  kind: "motion",
  order: 2270,
  title: "共収縮で関節を固める",
  aka: ["Co-contraction and Joint Stiffness"],
  summary: "力を抜くことと固めることは、筋の働かせ方の両極である。デモでは棒の高さのばらつきを、剛性の変化で揺れ幅が変わる模式として見せる。",
  loop: 5,
  uses: ["diagram", "film"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "関節が常に柔らかい", on: "共収縮で揺れが小さくなる" },
  values: ["loop 5s", "count 16 · freq 3", "cycles 3 / loop · amp 0.48", "#80ed99 → #22577a → #c7f9cc"],
};
export default meta;
