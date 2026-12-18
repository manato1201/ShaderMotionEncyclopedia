/* シールドバリア — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "force-field-shield",
  cat: "shader-sf",
  kind: "shader",
  order: 100,
  title: "シールドバリア",
  aka: ["Force Field", "エネルギーバリア", "防御フィールド"],
  summary:
    "人物を包む球面にフレネルで縁を光らせ、六角形の格子を薄く浮かべる。弾が当たった点から波紋が広がると、見えない壁が攻撃を受け止めていることが分かる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["bold", "immersive"],
  compare: { off: "バリアなし(弾が届く)", on: "バリアが弾を受け止める" },
  values: [
    "loop 4s",
    "半径 1.35",
    "フレネル指数 2.4",
    "六角格子 scale 9",
    "波紋 衝突から 0.9s で消滅",
  ],
  related: ["fresnel-rim", "dissolve"]
};
export default meta;
