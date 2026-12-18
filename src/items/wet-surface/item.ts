/* 濡れた表面 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wet-surface",
  cat: "shader-surface",
  kind: "shader",
  order: 390,
  title: "濡れた表面",
  aka: ["Wet Surface", "雨上がり", "濡れた石"],
  summary: "水の膜が表面の凹凸を埋めると、散乱が減って色が濃く見え、反射は鋭く締まる。拡散を暗くし、鏡面の指数と強さを上げると濡れた質感になる。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["calm", "immersive"],
  compare: { off: "乾いた面", on: "暗く、鏡面が強く鋭くなる" },
  values: ["暗さ 最大 0.55 倍", "鏡面指数 24 → 最大 180", "鏡面の強さ 0.25 → 最大 1.2", "loop 6s"],
  related: ["iridescent-film", "snow-on-top", "fresnel-rim"]
};
export default meta;
