/* 時間ディザによる中間透明度 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "temporal-dither-transparency",
  cat: "reveal",
  kind: "shader",
  order: 2260,
  title: "時間ディザによる中間透明度",
  aka: ["Temporal Dither Transparency"],
  summary: "各フレームでは二値でも、速く切り替われば目には中間の濃さとして映る。半透明の重なり順序の問題を避けながら、薄れの段階が作れる。デモでは点滅の割合で濃さが変わる面と、その時間平均の見え方として見せる。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["calm", "explanatory"],
  compare: { off: "二値のまま切り替わる面", on: "時間平均で中間になる面" },
  values: ["loop 4s", "count 36 · freq 8", "cycles 2 / loop · amp 0.375", "#2a9d8f → #e9c46a → #264653"],
};
export default meta;
