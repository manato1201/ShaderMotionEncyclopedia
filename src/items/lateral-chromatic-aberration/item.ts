/* 色収差(画面端で色が離れる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "lateral-chromatic-aberration",
  cat: "shader-post",
  kind: "shader",
  order: 280,
  title: "色収差(画面端で色が離れる)",
  aka: ["Chromatic Aberration", "横方向の色収差"],
  summary: "レンズの倍率が波長で違うと、画面端ほど赤と青の像が放射方向に離れていく。街の風景写真にonで色収差を付けると、中心はそのままに四隅の輪郭へ色の縁が出て、offでは色が重なって白く見える。",
  loop: 4,
  uses: ["game", "product"],
  impressions: ["explanatory", "dreamy"],
  compare: { off: "色が重なって白く見える", on: "端ほど色が放射方向に離れる" },
  values: ["loop 4s", "四隅のずれ 約7〜11.5px(1024px幅換算)", "中心ではずれ 0"],
};
export default meta;
