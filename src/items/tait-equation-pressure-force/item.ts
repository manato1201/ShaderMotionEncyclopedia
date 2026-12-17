/* テイト状態方程式によるSPH圧力 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tait-equation-pressure-force",
  cat: "flow",
  kind: "shader",
  order: 2020,
  title: "テイト状態方程式によるSPH圧力",
  aka: ["Tait Equation of State"],
  summary: "弱圧縮性SPHでは非圧縮条件を直接解かず、密度が基準からずれるほど圧力を発生させ、圧縮側では強く押し戻す。デモでは圧縮された粒群が膨らんで戻る様子として見せる。",
  loop: 5,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "圧力がなく粒が重なり続ける", on: "詰まった所から粒が押し広げられる" },
  values: ["loop 5s", "count 23 · freq 6", "cycles 2 / loop · amp 0.225", "#0b3d5c → #1b9aaa → #f4f1de"],
};
export default meta;
