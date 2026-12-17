/* 平面投影の影 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "planar-projected-shadows",
  cat: "lighting",
  kind: "shader",
  order: 2360,
  title: "平面投影の影",
  aka: ["Planar Projected Shadows"],
  summary: "平面が決まれば影は投影行列で直接描けるため、影地図なしで鋭い影が得られる。デモでは物体の形が板の上に伸びて写る様子として見せる。",
  loop: 5,
  uses: ["game", "film"],
  impressions: ["explanatory", "bold"],
  compare: { off: "地面に影がない", on: "投影された輪郭の影" },
  values: ["loop 5s", "count 58 · freq 5", "cycles 3 / loop · amp 0.2", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;
