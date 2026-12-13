/* 押し出しの場面転換 — 一覧・検索・カードに出す項目 */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "slide-push",
  cat: "transition",
  kind: "motion",
  order: 110,
  title: "押し出しの場面転換",
  aka: ["Slide Push", "プッシュ"],
  summary: "新しい場面が横から入ってきて、古い場面を同じ速さで押し出す。2つの場面が接したまま動くので、隣り合った場所へ移る感覚になる。",
  loop: 6,
  uses: ["ui", "film", "game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "切り替える", on: "新しい場面が古い場面を押し出す" },
  values: ["場面の幅 4.4", "押し出し 1.2s × 2(行き・戻り)", "2場面の速さは同一", "ease smoothstep"],
  related: ["match-cut", "cube-rotate", "plane-wipe", "portal-push"],
};
export default meta;
