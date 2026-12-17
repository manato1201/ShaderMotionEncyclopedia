/* ウォーリーのF2−F1(境界で零になる場) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "worley-f2-minus-f1",
  cat: "procedural",
  kind: "shader",
  order: 2160,
  title: "ウォーリーのF2−F1(境界で零になる場)",
  aka: ["Worley Noise F2-F1"],
  summary: "境界線が谷として現れ、セルの内側ほど概ね高くなる場になる。デモでは境界が谷になる距離の差の場として見せ、塗り分けられたセルとの対比で原理が読めるようにする。",
  loop: 4,
  uses: ["product", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "塗り分けられたセル", on: "境界が谷になる距離の差の場" },
  values: ["loop 4s", "count 41 · freq 8", "cycles 4 / loop · amp 0.18", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
