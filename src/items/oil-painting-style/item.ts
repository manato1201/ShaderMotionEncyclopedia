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
    "絵を筆の跡の集まりとして描き直す。跡の向きを輪郭に沿わせ、毛筋と盛り上がりの明暗とキャンバスの目を重ねると、絵の具で描いた絵に見える。色が細かく変わる所だけ細い筆を重ねると形が残る。",
  loop: 6,
  uses: ["film", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "元の絵", on: "筆跡の残る油絵" },
  values: [
    "loop 6s",
    "筆 3 段 22・46・100",
    "向きは輪郭に沿う",
    "キャンバス目 190",
    "額縁つき風景",
  ],
  related: ["kuwahara-painterly-filter", "dissolve"]
};
export default meta;
