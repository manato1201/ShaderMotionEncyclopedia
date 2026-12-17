/* フレームブレンド(平均による中間生成) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-blending-interpolation",
  cat: "interpolation",
  kind: "motion",
  order: 2410,
  title: "フレームブレンド(平均による中間生成)",
  aka: ["Frame Blending"],
  summary: "動きを推定せず平均するだけでも時間の段差は和らぐが、輪郭が二重に残る。デモでは縞模様の板として、前後の像を重ねる考え方を見せる。",
  loop: 5,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "段差のあるコマ送り", on: "二重像で滑らかに見える" },
  values: ["loop 5s", "count 20 · freq 10", "cycles 4 / loop · amp 0.35", "#2a9d8f → #e9c46a → #e76f51"],
};
export default meta;
