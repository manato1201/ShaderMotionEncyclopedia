/* 温度差による熱浮力 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "thermal-buoyancy-density-gradient",
  cat: "flow",
  kind: "shader",
  order: 2210,
  title: "温度差による熱浮力",
  aka: ["Thermal Buoyancy"],
  summary: "熱浮力は温度場から密度差を見積もり、軽い部分を持ち上げる力を速度場へ加えることで対流を生む。デモでは要素の群れの動きとして、熱い塊が上がる対流の考え方を見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "浮力がなく煙が漂うだけ", on: "熱い部分が上昇し対流が起きる" },
  values: ["loop 4s", "count 67 · freq 7", "cycles 1 / loop · amp 0.27", "#123a5c → #2e86ab → #a8dadc"],
};
export default meta;
