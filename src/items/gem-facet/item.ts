/* 宝石のファセット — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gem-facet",
  cat: "shader-surface",
  kind: "shader",
  order: 150,
  title: "宝石のファセット",
  aka: ["Gem Facet", "ファセット", "ブリリアントカット"],
  summary:
    "カットされた宝石は、面(ファセット)ごとに平らな法線で光を返し、色分散と閃光で輝く。画面微分から面の法線を求め、面ごとに明滅させると、回すたびに面が次々に閃く宝石に見える。",
  loop: 6,
  uses: ["product", "game", "film"],
  impressions: ["bold", "dreamy"],
  compare: { off: "未カットの原石", on: "カット済みの宝石" },
  values: [
    "loop 6s · 回転 1 周",
    "三角形 32枚(8 角形カット)",
    "sparkle 1.30",
    "閃光 3 周期/loop",
  ],
  related: ["refraction-glass", "total-internal-reflection", "fresnel-rim"],
};
export default meta;
