/* 前方合成レイマーチング積分 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "front-to-back-raymarch-compositing",
  cat: "volumetrics",
  kind: "shader",
  order: 2010,
  title: "前方合成レイマーチング積分",
  aka: ["Front-to-Back Raymarching"],
  summary: "体積レイマーチングは視線を細かく刻み、各区間の散乱光に残りの透過率を掛けて手前から足していく。デモでは半透明の塊を貫く視線の区間として見せる。",
  loop: 8,
  uses: ["film", "product"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "表面だけを描き内部が見えない", on: "区間ごとの寄与が積み上がる" },
  values: ["loop 8s", "count 37 · freq 12", "cycles 4 / loop · amp 0.315", "#14213d → #3a86ff → #caf0f8"],
};
export default meta;
