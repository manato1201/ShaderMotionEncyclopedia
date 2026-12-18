/* 潰れて戻るソフトボディ(形状マッチング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shape-matching-soft-body",
  cat: "motion-physics",
  kind: "motion",
  order: 310,
  title: "潰れて戻るソフトボディ(形状マッチング)",
  aka: ["Shape Matching Soft Body"],
  summary: "元の形への復元を目標位置として与えると、潰れてから元の形へ戻ろうとする軟体の挙動が得られる。デモはゼリーの立方体をプレスで潰して比べる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "潰れたまま戻らない", on: "元の形へ引き戻される" },
  values: ["loop 4s", "最大の潰れ 58%", "減衰振動で復元"],
};
export default meta;
