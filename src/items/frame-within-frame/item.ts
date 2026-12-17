/* 画面の中の画面で囲む — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "frame-within-frame",
  cat: "camera",
  kind: "motion",
  order: 2050,
  title: "画面の中の画面で囲む",
  aka: ["Frame Within a Frame"],
  summary: "枠の中の枠は、視線を内側へ閉じ込める。デモでは板上の格子を内側の境界の模式として見せ、二重に囲む構図を表す。",
  loop: 10,
  uses: ["film", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "境界が画面の縁だけ", on: "内側の枠が主役を囲む" },
  values: ["loop 10s", "count 40 · freq 4", "cycles 1 / loop · amp 0.42", "#b388ff → #651fff → #84ffff"],
};
export default meta;
