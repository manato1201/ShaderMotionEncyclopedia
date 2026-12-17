/* ワンタイル(辺の色合わせ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wang-tiles-edge-matching",
  cat: "procedural",
  kind: "shader",
  order: 2340,
  title: "ワンタイル(辺の色合わせ)",
  aka: ["Wang Tiles"],
  summary: "タイルの種類が少なくても、辺の色の制約から複雑な並びが生まれ、集合によっては周期的な敷き詰めができない。デモでは辺の色が一致する並びとして見せ、色の合わないタイルの並びとの対比で原理が読めるようにする。",
  loop: 6,
  uses: ["film", "diagram"],
  impressions: ["explanatory", "bold"],
  compare: { off: "色の合わないタイルの並び", on: "辺の色が一致する並び" },
  values: ["loop 6s", "count 53 · freq 12", "cycles 4 / loop · amp 0.58", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
