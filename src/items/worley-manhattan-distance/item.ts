/* マンハッタン距離のセルラー — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "worley-manhattan-distance",
  cat: "procedural",
  kind: "shader",
  order: 2170,
  title: "マンハッタン距離のセルラー",
  aka: ["Manhattan Distance Cellular Noise"],
  summary: "等距離線が軸に沿った菱形になり、人工的で幾何学的なセル模様になる。デモでは菱形の等高線を持つセルとして見せ、丸みのあるセルとの対比で原理が読めるようにする。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "丸みのあるセル", on: "菱形の等高線を持つセル" },
  values: ["loop 5s", "count 48 · freq 13", "cycles 1 / loop · amp 0.55", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
