/* パララックスマッピング — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "parallax-mapping",
  cat: "shader-light",
  kind: "shader",
  order: 420,
  title: "パララックスマッピング",
  aka: ["Parallax Mapping", "視差マッピング", "レンガの凹凸"],
  summary:
    "高さマップに応じてテクスチャの参照位置を視線方向へずらすと、平らな板のレンガが実際に凹凸しているように見える。視点が横に動くとき、目地の奥が隠れたり現れたりするのが要点。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "explanatory"],
  compare: { off: "平らなレンガ柄", on: "凹凸して見えるレンガ壁" },
  values: [
    "loop 6s",
    "視差 scale 0.06",
    "レンガ 6×4",
    "目地深さ 1.0",
    "視点 横移動 ±1.6",
  ],
  related: ["brick-pattern", "parallax-occlusion"]
};
export default meta;
