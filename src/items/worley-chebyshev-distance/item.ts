/* チェビシェフ距離のセルラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "worley-chebyshev-distance",
  cat: "procedural",
  kind: "shader",
  order: 2180,
  title: "チェビシェフ距離のセルラー",
  aka: ["Chebyshev Distance Cellular Noise"],
  summary: "等距離線が軸平行な正方形になり、格子感の強いセル模様になる。デモでは正方形の等高線を持つセルとして見せ、丸みのあるセルとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["diagram", "ui"],
  impressions: ["soft", "explanatory"],
  compare: { off: "丸みのあるセル", on: "正方形の等高線を持つセル" },
  values: ["loop 6s", "count 55 · freq 4", "cycles 2 / loop · amp 0.46", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
