/* 経路スプライン(Catmull-Rom) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "catmull-rom-spline",
  cat: "motion-basic",
  kind: "motion",
  order: 50,
  title: "経路スプライン(Catmull-Rom)",
  aka: ["Catmull-Rom Spline"],
  summary: "通過点をすべて通り、前後の点から接線が決まる曲線は、手描きのカメラ経路や飛行経路に向く。森の門をくぐるドローンで、滑らかな曲線と点を直線で結ぶ折れ線を比べる。",
  loop: 6,
  uses: ["film", "game"],
  impressions: ["explanatory", "bold"],
  compare: { off: "門を直線で結ぶ折れ線(角で向きが跳ぶ)", on: "全ての門を通る滑らかな曲線" },
  values: ["loop 6s", "通過点 7", "centripetal 型", "弧長で等速"],
};
export default meta;
