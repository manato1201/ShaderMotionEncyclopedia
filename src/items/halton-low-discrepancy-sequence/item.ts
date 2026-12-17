/* ハルトン列(準モンテカルロ積分) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "halton-low-discrepancy-sequence",
  cat: "procedural",
  kind: "shader",
  order: 2070,
  title: "ハルトン列(準モンテカルロ積分)",
  aka: ["Halton Sequence"],
  summary: "点を追加するたびに空白が埋まり、滑らかな関数の積分では誤差が乱数標本より速く減りやすい。デモでは均等に埋まる標本点として見せ、偏りのある標本点との対比で原理が読めるようにする。",
  loop: 5,
  uses: ["game", "diagram"],
  impressions: ["explanatory", "calm"],
  compare: { off: "偏りのある標本点", on: "均等に埋まる標本点" },
  values: ["loop 5s", "count 58 · freq 5", "cycles 3 / loop · amp 0.53", "#bc4749 → #6a994e → #f2e8cf"],
};
export default meta;
