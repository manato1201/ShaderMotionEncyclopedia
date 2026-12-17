/* オプティカルフローによるフレーム補間 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-interpolation-optical-flow",
  cat: "screen",
  kind: "shader",
  order: 2280,
  title: "オプティカルフローによるフレーム補間",
  aka: ["Frame Interpolation"],
  summary: "物体がどこへ動いたかを推定して半分だけ進めると、存在しなかった中間の瞬間が作れる。デモでは道を進む物体として、中間位置への写像をなぞらえる。",
  loop: 6,
  uses: ["product", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "動きがカクついて見える", on: "中間の位置に絵が補われる" },
  values: ["loop 6s", "count 47 · freq 8", "cycles 4 / loop · amp 0.47", "#10002b → #9d4edd → #e0aaff"],
};
export default meta;
