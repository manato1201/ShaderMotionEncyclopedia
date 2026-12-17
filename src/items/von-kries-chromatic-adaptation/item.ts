/* 色順応とvon Kries変換 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "von-kries-chromatic-adaptation",
  cat: "colorscience",
  kind: "shader",
  order: 2090,
  title: "色順応とvon Kries変換",
  aka: ["von Kries Chromatic Adaptation"],
  summary: "錐体空間で成分ごとの倍率を掛けると、異なる照明下の色の対応を近似できる。デモでは球の表面の勾配として、照明色の変化と順応後の見えをなぞらえる。",
  loop: 8,
  uses: ["diagram", "product"],
  impressions: ["calm", "soft"],
  compare: { off: "照明色に引っ張られて色が寄る", on: "順応して白が白に戻る" },
  values: ["loop 8s", "count 68 · freq 13", "cycles 1 / loop · amp 0.54", "#e4572e → #f2a541 → #2e86ab"],
};
export default meta;
