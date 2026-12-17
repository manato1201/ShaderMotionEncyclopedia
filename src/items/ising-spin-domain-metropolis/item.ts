/* イジング模型(スピンの領域) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ising-spin-domain-metropolis",
  cat: "procedural",
  kind: "shader",
  order: 2490,
  title: "イジング模型(スピンの領域)",
  aka: ["Ising Model / Metropolis"],
  summary: "温度を下げると小さな領域が合体して大きな磁区へ育つ。デモでは合体して育つ磁区として見せ、乱雑なスピンの並びとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "乱雑なスピンの並び", on: "合体して育つ磁区" },
  values: ["loop 6s", "count 78 · freq 3", "cycles 3 / loop · amp 0.15", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;
