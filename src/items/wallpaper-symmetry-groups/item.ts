/* 壁紙群(平面対称群による模様) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wallpaper-symmetry-groups",
  cat: "procedural",
  kind: "shader",
  order: 2370,
  title: "壁紙群(平面対称群による模様)",
  aka: ["Wallpaper Groups"],
  summary: "小さな原画から、対称性の種類ごとに性格の違う全面模様が生まれる。デモでは対称操作で広がる全面模様として見せ、対称性のない原画との対比で原理が読めるようにする。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "対称性のない原画", on: "対称操作で広がる全面模様" },
  values: ["loop 4s", "count 74 · freq 13", "cycles 3 / loop · amp 0.31", "#606c38 → #dda15e → #283618"],
};
export default meta;
