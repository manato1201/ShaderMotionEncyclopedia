/* かかとからつま先への転がり — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "foot-rocker-heel-to-toe",
  cat: "motion-character",
  kind: "motion",
  order: 120,
  title: "かかとからつま先への転がり",
  aka: ["Foot Rocker Sequence"],
  summary: "歩く足は平らに着いて平らに離れるのではなく、かかとで着いて足裏を転がし、つま先で蹴って離れる。接地点の移動が歩行の自然さを作る。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "足裏全体が平らに着く", on: "接地点がかかとからつま先へ移る" },
  values: ["loop 8s", "歩幅 1.5", "足の傾き +24°→−36°"],
};
export default meta;
