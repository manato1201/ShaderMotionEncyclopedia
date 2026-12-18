/* 太陽の周りの氷晶ハロ(22度環) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ice-crystal-halo-22",
  cat: "shader-weather",
  kind: "shader",
  order: 150,
  title: "太陽の周りの氷晶ハロ(22度環)",
  aka: ["22-Degree Halo"],
  summary: "薄雲の中の氷晶がプリズムとして働き、太陽から22度の方向に光が集まって環を作る。環の内側は赤く、外側は青い。",
  loop: 6,
  uses: ["diagram", "product"],
  impressions: ["dreamy", "explanatory"],
  compare: { off: "環のない空", on: "太陽を囲む22度の環" },
  values: ["loop 6s", "環の半径22°", "内側が赤い"],
};
export default meta;
