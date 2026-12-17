/* 回転順序とジンバルロック — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "euler-order-gimbal-lock",
  cat: "constraints",
  kind: "motion",
  order: 2250,
  title: "回転順序とジンバルロック",
  aka: ["Euler Order and Gimbal Lock"],
  summary: "可動範囲の小さい軸を回転順序の中間に置くことで、中間軸が直角になって軸が重なる事態を避けやすくできる。デモでは回転体を回転表現の模式として見せ、軸の重なりは考え方として示す。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "順序を考えず軸が重なる", on: "可動範囲の小さい軸を中間に置く" },
  values: ["loop 5s", "count 50 · freq 5", "cycles 3 / loop · amp 0.28", "#7c3aed → #c4b5fd → #fb7185"],
};
export default meta;
