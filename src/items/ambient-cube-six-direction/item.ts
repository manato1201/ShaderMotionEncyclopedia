/* アンビエントキューブ(六方向) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ambient-cube-six-direction",
  cat: "lighting",
  kind: "shader",
  order: 2730,
  title: "アンビエントキューブ(六方向)",
  aka: ["Ambient Cube"],
  summary: "六方向の色を持てば、壁の色や窓の明るさのような方向性のある環境光を安く表せる。デモでは面の向きごとに色味が変わる立方体として見せる。",
  loop: 6,
  uses: ["ui", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "上下だけの環境色", on: "六方向で変わる色味" },
  values: ["loop 6s", "count 43 · freq 6", "cycles 3 / loop · amp 0.36", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;
