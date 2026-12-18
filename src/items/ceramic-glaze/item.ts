/* 陶器の釉薬 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";
const meta: ItemMeta = {
  id: "ceramic-glaze",
  cat: "shader-surface",
  kind: "shader",
  order: 50,
  title: "陶器の釉薬",
  aka: ["Ceramic Glaze", "釉薬", "貫入"],
  summary: "陶器の表面を覆うガラス質の釉薬。下部に溜まって濃くなる色、細かい貫入のひび、鋭い鏡面反射の筋を重ねると、焼き物のつやと深みが出る。素地のままのマットな質感との差が分かりやすい。",
  loop: 8,
  uses: ["product", "film", "game"],
  impressions: ["calm", "soft"],
  compare: { off: "釉薬なしの素地", on: "つやと貫入のある釉薬" },
  values: ["loop 8s", "つや gloss 1.0", "鏡面指数 90", "貫入 voronoi 28×18"],
  related: ["toon-ramp", "snow-on-top"],
};
export default meta;
