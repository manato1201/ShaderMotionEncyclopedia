/* 球面追跡(レイマーチング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "sphere-tracing",
  cat: "sdf",
  kind: "shader",
  order: 2140,
  title: "球面追跡(レイマーチング)",
  aka: ["Sphere Tracing"],
  summary: "表面から遠い所では大きく進み、近づくほど歩幅が細かくなる。デモでは道を進む物体として、距離に応じて歩幅が変わる考え方をなぞらえる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "一定の刻みで進む", on: "距離に応じて歩幅が変わる" },
  values: ["loop 8s", "count 103 · freq 14", "cycles 2 / loop · amp 0.36", "#3d405b → #81b29a → #f2cc8f"],
};
export default meta;
