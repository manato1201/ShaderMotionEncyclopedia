/* 反射像の流れによる面の起伏の読み — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "reflection-flow-surface-cue",
  cat: "depth",
  kind: "motion",
  order: 2250,
  title: "反射像の流れによる面の起伏の読み",
  aka: ["Reflection Flow Surface Cue"],
  summary: "起伏のある面では反射像が伸び縮みし、視点を動かすと像の流れ方に起伏が現れる。色や陰影が乏しい面でも、反射の歪みが形を伝える。デモでは模様を映した曲面の上で、反射像が歪んで流れる様子として見せる。",
  loop: 10,
  uses: ["ui", "game"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "反射のない平らに見える面", on: "反射の歪みで起伏が読める面" },
  values: ["loop 10s", "count 48 · freq 5", "cycles 1 / loop · amp 0.33", "#4361ee → #f72585 → #ffd60a"],
};
export default meta;
