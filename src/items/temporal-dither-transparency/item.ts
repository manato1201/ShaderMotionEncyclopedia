/* 時間ディザの半透明(点滅で薄く見せる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-dither-transparency",
  cat: "shader-sf",
  kind: "shader",
  order: 310,
  title: "時間ディザの半透明(点滅で薄く見せる)",
  aka: ["Temporal Dither", "ディザ透明"],
  summary: "各フレームでは描くか描かないかの二値でも、画素ごとに速く切り替われば目には中間の濃さとして映る。半透明の重なり順序の問題を避けながら薄れの段階が作れる。幽霊のような人物で、onでは市松模様の点滅で向こうが透け、offでは全体が点滅するだけになる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "全体が点滅するだけ", on: "画素の点滅で中間の濃さになる" },
  values: ["loop 4s", "濃さ 22%→62%", "市松 2×2 + フレーム反転"],
};
export default meta;
