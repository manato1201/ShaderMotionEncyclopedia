/* 油絵風 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "oil-painting-style",
  cat: "shader-post",
  kind: "shader",
  order: 340,
  title: "油絵風",
  aka: ["Oil Painting", "油彩風", "厚塗り"],
  summary:
    "風景の色を段階に丸め、筆の流れに沿った筋とキャンバスの目を重ねると、写真ではなく絵の具で描いた絵に見える。色の境界に絵の具の盛り上がりの明暗を付けると厚塗りらしくなる。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "滑らかな風景", on: "筆跡の残る油絵" },
  values: [
    "loop 6s",
    "色段階 6",
    "筆筋ノイズ 横9×縦55",
    "キャンバス目 sin 900×700",
    "額縁つき風景",
  ],
  related: ["kuwahara-painterly-filter", "dissolve"]
};
export default meta;
