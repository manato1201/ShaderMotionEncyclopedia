/* 音を先行・遅延させるLカットとJカット — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "l-cut-j-cut-audio-lead",
  cat: "camera",
  kind: "motion",
  order: 2170,
  title: "音を先行・遅延させるLカットとJカット",
  aka: ["L-Cut and J-Cut"],
  summary: "次の場面の音が先に聞こえるJカットと、前の音が次の画に残るLカットは、どちらも観客を自然に次へ引く。デモでは棒の列に生じる位相のずれとして、音と映像の境界がずれる模式を見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "音と映像が同時に切り替わる", on: "音と映像の境界がずれる" },
  values: ["loop 5s", "count 16 · freq 9", "cycles 1 / loop · amp 0.3", "#4cc9f0 → #4361ee → #f72585"],
};
export default meta;
