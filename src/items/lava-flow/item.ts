/* 溶岩流 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "lava-flow",
  cat: "shader-vfx",
  kind: "shader",
  order: 130,
  title: "溶岩流",
  aka: ["Lava Flow", "マグマ", "溶岩の川"],
  summary: "岩の間を流れる溶岩の川。蛇行する水路のマスクの中を、周期ノイズで下流へ流れる熱の模様で満たし、冷えた地殻の板の割れ目から光が漏れるようにすると、熱くて重い流れになる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "冷えて固まった黒い岩", on: "割れ目から光る溶岩の流れ" },
  values: ["loop 8s", "熱量 heat 1.2", "流れ 2周期/loop", "地殻 voronoi 8×14"],
  related: ["fire-flicker", "smoke-rise"],
};
export default meta;
