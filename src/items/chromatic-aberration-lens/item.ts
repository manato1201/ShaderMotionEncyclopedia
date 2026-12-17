/* レンズの色収差 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "chromatic-aberration-lens",
  cat: "optics",
  kind: "shader",
  order: 2270,
  title: "レンズの色収差",
  aka: ["Chromatic Aberration"],
  summary: "レンズは青を強く曲げるため、色ごとに焦点位置と倍率が違い、輪郭に色の縁が出る。デモでは板の輪郭に色の帯が現れる様子として見せる。",
  loop: 5,
  uses: ["product", "diagram"],
  impressions: ["immersive", "soft"],
  compare: { off: "色のにじまない輪郭", on: "輪郭の色の帯" },
  values: ["loop 5s", "count 48 · freq 5", "cycles 3 / loop · amp 0.45", "#a7f3d0 → #38bdf8 → #1e293b"],
};
export default meta;
