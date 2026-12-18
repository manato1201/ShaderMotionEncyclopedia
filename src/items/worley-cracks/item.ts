/* ひび割れの模様 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "worley-cracks",
  cat: "shader-surface",
  kind: "shader",
  order: 410,
  title: "ひび割れの模様",
  aka: ["Worley Cracks", "ボロノイのひび"],
  summary: "一番近い種点までの距離 F1 と二番目までの距離 F2 の差が小さい所は、セルの境目に当たる。そこを暗くして中心を光らせると、乾いた土や割れた陶器のようなひびの網が一様な面に現れる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["tense", "explanatory"],
  compare: { off: "一様な面", on: "セルの境目に線が走る" },
  values: [
    "cell scale 3.0",
    "crack width 0.08",
    "glow 脈打ち 6s で 1 周",
    "セルごとの色のばらつき ±8%",
  ],
  related: ["voronoi-cells", "ridged-mountains"]
};
export default meta;
