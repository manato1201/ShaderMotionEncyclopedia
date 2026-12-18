/* 辺の色がつながるタイル模様（ワンタイル） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wang-tiles-edge-matching",
  cat: "shader-procedural",
  kind: "shader",
  order: 750,
  title: "辺の色がつながるタイル模様（ワンタイル）",
  aka: ["Wang Tiles"],
  summary: "タイルの辺の色が隣と合うように並べると、少ない種類のタイルから道や川が途切れず続く模様が生まれる。辺の制約だけで、繰り返しに見えない敷き詰めができる。",
  loop: 6,
  uses: ["game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "辺の色が合わず道が途切れる", on: "辺の色が合って道が続く" },
  values: ["loop 6s", "タイル 8×6 枚", "辺の色 3 種", "道と川の 2 系統"],
};
export default meta;
