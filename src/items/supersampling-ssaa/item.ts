/* スーパーサンプリング(SSAA) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "supersampling-ssaa",
  cat: "sampling",
  kind: "shader",
  order: 2030,
  title: "スーパーサンプリング(SSAA)",
  aka: ["Supersampling Anti-Aliasing"],
  summary: "高い解像度で描いてから縮めると、輪郭も模様も画素内の割合が色に反映される。デモでは細かい市松模様の板として、縮小平均で割合が階調になる考え方をなぞらえる。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["explanatory", "bold"],
  compare: { off: "輪郭が階段状にギザつく", on: "割合に応じた中間色で滑らか" },
  values: ["loop 6s", "count 42 · freq 13", "cycles 3 / loop · amp 0.32", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
