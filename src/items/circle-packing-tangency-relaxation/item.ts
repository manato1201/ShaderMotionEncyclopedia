/* 円充填の石畳（接する円で隙間を埋める） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "circle-packing-tangency-relaxation",
  cat: "shader-procedural",
  kind: "shader",
  order: 70,
  title: "円充填の石畳（接する円で隙間を埋める）",
  aka: ["Circle Packing"],
  summary: "大きさの違う丸石を、重ならず接し合うように並べると隙間が埋まって有機的な石畳になる。緩和で押し合うと、小さい石が大きな石の隙間へ入り込む。",
  loop: 5,
  uses: ["game", "product"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "重なり合って隙間だらけ", on: "接し合って隙間を埋める" },
  values: ["丸石 90 個 · 半径 0.09-0.34m", "盤 4.4×3.2m", "緩和 240 回"],
};
export default meta;
