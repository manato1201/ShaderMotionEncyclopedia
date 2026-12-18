/* 並走して追う — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "tracking-follow",
  cat: "motion-camera",
  kind: "motion",
  order: 370,
  title: "並走して追う(対象とカメラが一緒に動く)",
  aka: ["Tracking Follow", "トラッキング", "並走ショット"],
  summary:
    "動く対象とカメラを同じ横移動で並走させ、対象との相対位置を一定に保つ。対象は画面の同じ場所に留まり、背景と手前の柱だけが反対向きに流れて、速さと奥行きが伝わる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["immersive", "brisk"],
  compare: { off: "固定", on: "動く対象に並んで動く" },
  values: [
    "対象x = 3.2·sin(2πt/6)",
    "周期 6s · 振幅 3.2",
    "カメラ y 1.8 · z 6.5",
    "背景の柱 z -3 · 手前の柱 z 3",
    "FOV 42°",
  ],
  related: ["dolly-zoom"]
};
export default meta;
