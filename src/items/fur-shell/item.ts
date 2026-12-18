/* 毛皮 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "fur-shell",
  cat: "shader-surface",
  kind: "shader",
  order: 140,
  title: "毛皮",
  aka: ["Shell Fur", "シェルファー", "毛並み"],
  summary:
    "体の表面を法線方向へ少しずつ押し出した殻を何層も重ね、各層で毛の断面だけを残して他を捨てる。層が重なって毛束の流れと毛先の透けが出て、滑らかな体が毛皮の動物になる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["soft", "immersive"],
  compare: { off: "つるつるの体", on: "層を重ねた毛皮" },
  values: [
    "loop 6s",
    "殻 18 層",
    "毛の長さ 0.09",
    "毛束セル 220×150(UV)",
    "風の揺れ 2 周期/loop",
  ],
};
export default meta;
