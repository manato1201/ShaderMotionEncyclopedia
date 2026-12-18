/* ポアソンディスク散布 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "poisson-disk-sampling",
  cat: "shader-procedural",
  kind: "shader",
  order: 370,
  title: "ポアソンディスク散布",
  aka: ["Poisson disk"],
  summary: "点同士が近づきすぎず、格子状にもならない散らばりで木や岩・草を置くと、自然な密度の風景になる。最小距離を守って候補を棄却するのが基本の作り方。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["soft", "explanatory"],
  compare: { off: "無作為:固まって重なる", on: "近づきすぎない自然な散らばり" },
  values: ["loop 4s", "配置 34 個", "最小距離 0.92 m"],
};
export default meta;
