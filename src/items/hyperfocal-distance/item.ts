/* 過焦点距離で無限遠まで入れる — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "hyperfocal-distance",
  cat: "camera",
  kind: "motion",
  order: 2210,
  title: "過焦点距離で無限遠まで入れる",
  aka: ["Hyperfocal Distance"],
  summary: "風景撮影では、遠景と近景を両立させるピント位置がある。デモでは棒の列の高さの分布を、鮮明な範囲が手前から奥まで届く条件の模式として見せる。",
  loop: 5,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "遠景か近景のどちらかがぼける", on: "近景から遠景まで鮮明になる" },
  values: ["loop 5s", "count 18 · freq 6", "cycles 2 / loop · amp 0.18", "#ff8a80 → #37474f → #ffe082"],
};
export default meta;
