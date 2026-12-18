/* 葉のはためき — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "leaf-wind-flutter",
  cat: "shader-weather",
  kind: "shader",
  order: 1100,
  title: "葉のはためき",
  aka: ["Leaf Flutter", "Foliage Wind", "葉の揺れ"],
  summary:
    "木の葉が風ではためく動き。枝全体のゆっくりした揺れと、葉 1 枚ごとの速い回転を重ねる。法線も一緒に揺らすと、光のちらつきまで出る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["immersive", "soft", "brisk"],
  compare: { off: "葉が固まって静止する", on: "枝の揺れ+葉のはためき" },
  values: [
    "loop 6s",
    "はためき flutter 0.9",
    "周波数 3 回/loop",
    "葉 520 枚インスタンス",
  ],
  related: ["leaf-translucency-ao", "wind-sway", "particle-leaves", "vertex-wave-flag"],
};
export default meta;
