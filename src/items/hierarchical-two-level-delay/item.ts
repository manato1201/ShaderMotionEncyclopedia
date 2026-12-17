/* 階層二段の遅延 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hierarchical-two-level-delay",
  cat: "array",
  kind: "motion",
  order: 2110,
  title: "階層二段の遅延",
  aka: ["Hierarchical Two-Level Delay"],
  summary: "群ごとの遅れが大きな波を作り、群内の遅れが細部を作るので、二つの尺度の動きが重なる。デモでは群が順に動き出し、その中で要素がさらに順に動く様子として見せる。",
  loop: 6,
  uses: ["ui", "product"],
  impressions: ["brisk", "bold"],
  compare: { off: "一階層の順番だけ", on: "群と個体の二段の順番" },
  values: ["loop 6s", "count 48 · freq 6", "cycles 2 / loop · amp 0.35", "#7209b7 → #4cc9f0 → #f7f7f7"],
};
export default meta;
