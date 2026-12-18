/* 植生の距離フェード — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "vegetation-distance-fade",
  cat: "shader-weather",
  kind: "shader",
  order: 1070,
  title: "植生の距離フェード",
  aka: ["Distance Fade", "LOD Fade", "Dither Fade", "距離カリング"],
  summary:
    "遠くの草や茂みを描くのをやめる境目を、突然消すのではなく、縮小とディザでなだらかにフェードする。カメラが進んでもポップインが見えない。",
  loop: 6,
  uses: ["game"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "境目で突然現れる(ポップイン)", on: "縮小+ディザでなだらかに現れる" },
  values: [
    "loop 6s",
    "フェード中心 6.5m · 帯 2.5m",
    "草株 900 · 茂み 220",
    "カメラ往復 2.9m",
  ],
  related: ["landscape-grass-mask", "stochastic-alpha-hash", "ordered-dither", "wind-sway"],
};
export default meta;
