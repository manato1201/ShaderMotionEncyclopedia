/* フレームブレンド(コマ間の二重像) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-blending-interpolation",
  cat: "motion-special",
  kind: "motion",
  order: 30,
  title: "フレームブレンド(コマ間の二重像)",
  aka: ["Frame Blending"],
  summary: "低いフレームレートの素材は、前後のコマを重ねるだけでも時間の段差が和らぐ。代わりに速い物の輪郭が二重に残る。",
  loop: 5,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "段差のあるコマ送り", on: "二重像で滑らかに見える" },
  values: ["loop 5s", "source 8fps", "blend 0..1"],
};
export default meta;
