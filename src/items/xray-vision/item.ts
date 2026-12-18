/* X線透視 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "xray-vision",
  cat: "shader-sf",
  kind: "shader",
  order: 350,
  title: "X線透視",
  aka: ["X-Ray Vision", "透視", "骨格表示"],
  summary:
    "体の表面をフレネルで青く透かし、走査線が上下する帯の中だけ骨格を強く光らせる。皮膚が半透明になって肋骨・背骨・頭蓋が見える、医療スキャンや透視能力の表現になる。",
  loop: 6,
  uses: ["game", "film", "diagram"],
  impressions: ["tense", "explanatory"],
  compare: { off: "不透明な体(骨は見えない)", on: "透ける皮膚と光る骨格" },
  values: [
    "loop 6s",
    "走査帯 幅 0.16・上下 2 往復/loop",
    "フレネル指数 2.2",
    "皮膚の不透明度 0.16〜0.81",
  ],
};
export default meta;
