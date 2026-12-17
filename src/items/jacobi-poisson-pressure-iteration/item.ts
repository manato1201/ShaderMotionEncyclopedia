/* ヤコビ反復による圧力求解 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "jacobi-poisson-pressure-iteration",
  cat: "flow",
  kind: "shader",
  order: 2120,
  title: "ヤコビ反復による圧力求解",
  aka: ["Jacobi Poisson Solver"],
  summary: "ヤコビ法は圧力セルの値を近傍セルの平均と発散項から更新し、反復で滑らかな解へ近づける。デモでは圧力の山が反復ごとに均されていく様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "反復不足で圧力が凸凹のまま", on: "反復で滑らかな圧力場になる" },
  values: ["loop 5s", "count 93 · freq 8", "cycles 4 / loop · amp 0.27", "#0b3d5c → #1b9aaa → #f4f1de"],
};
export default meta;
