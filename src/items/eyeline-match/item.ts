/* 視線の先を次の画で見せる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "eyeline-match",
  cat: "camera",
  kind: "motion",
  order: 2090,
  title: "視線の先を次の画で見せる",
  aka: ["Eyeline Match"],
  summary: "誰かが画面外を見ると、観客はその先を知りたくなる。デモでは板上の放射の向きとして、視線の先へ注意が運ばれる模式を見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "視線の先が示されない", on: "視線の先の対象が示される" },
  values: ["loop 8s", "count 36 · freq 6", "cycles 1 / loop · amp 0.24", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
