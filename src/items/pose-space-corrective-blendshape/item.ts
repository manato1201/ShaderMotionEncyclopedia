/* 関節補正ブレンドシェイプ(肘と肩の膨らみ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pose-space-corrective-blendshape",
  cat: "motion-blend",
  kind: "motion",
  order: 260,
  title: "関節補正ブレンドシェイプ(肘と肩の膨らみ)",
  aka: ["Corrective Blendshape", "ポーズ空間補正"],
  summary: "関節を曲げたときの筋肉の膨らみを補正形状で足すとき、肩と肘の補正を単純に加算すると膨らみすぎる。腕を曲げる動作で、onでは合計に上限を設けて自然な力こぶになり、offでは上腕が不自然に太くなる。",
  loop: 8,
  uses: ["game", "product"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "補正が二重にかかって膨らみすぎる", on: "干渉を抑えた自然な力こぶ" },
  values: ["loop 8s", "肩駆動+肘駆動に上限", "膨らみ量の上限 0.28"],
};
export default meta;
