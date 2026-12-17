/* 焦点距離と画角の関係 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "focal-length-field-of-view",
  cat: "camera",
  kind: "motion",
  order: 2190,
  title: "焦点距離と画角の関係",
  aka: ["Focal Length and Field of View"],
  summary: "焦点距離が長いほど画角は狭く、短いほど広くなる。デモでは板上の放射の開きを画角になぞらえ、写る範囲の広狭の模式として見せる。",
  loop: 10,
  uses: ["game", "film"],
  impressions: ["tense", "explanatory"],
  compare: { off: "画角が固定されている", on: "焦点距離で画角が変わる" },
  values: ["loop 10s", "count 60 · freq 15", "cycles 4 / loop · amp 0.48", "#f4a261 → #264653 → #e9c46a"],
};
export default meta;
