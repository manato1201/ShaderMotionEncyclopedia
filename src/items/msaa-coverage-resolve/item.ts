/* MSAAの被覆率リゾルブ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "msaa-coverage-resolve",
  cat: "sampling",
  kind: "shader",
  order: 2040,
  title: "MSAAの被覆率リゾルブ",
  aka: ["Multisample Anti-Aliasing"],
  summary: "輪郭が画素をどれだけ覆うかをサンプル点の数で測り、その割合だけ図形の色を混ぜる。デモでは点群の散らばりとして、被覆した割合が階調になる考え方をなぞらえる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "soft"],
  compare: { off: "画素単位で入るか入らないか", on: "被覆率に応じた中間色" },
  values: ["loop 8s", "count 55 · freq 5", "cycles 4 / loop · amp 0.39", "#ff6b35 → #004e89 → #f7c548"],
};
export default meta;
