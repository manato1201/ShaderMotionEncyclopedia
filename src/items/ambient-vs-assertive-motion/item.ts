/* 環境モーションと主張的モーション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ambient-vs-assertive-motion",
  cat: "uimotion",
  kind: "motion",
  order: 2260,
  title: "環境モーションと主張的モーション",
  aka: ["Ambient vs Assertive Motion"],
  summary: "背景は静かに流れ、重要な知らせだけが強く動けば、強さの意味が保たれる。デモでは全体が穏やかにうねる環境側の動きとして見せる。",
  loop: 4,
  uses: ["ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "全てが同じ強さで常時動く", on: "背景は穏やか、警告だけ強い" },
  values: ["loop 4s", "count 43 · freq 4", "cycles 2 / loop · amp 0.23", "#0f766e → #5eead4 → #facc15"],
};
export default meta;
