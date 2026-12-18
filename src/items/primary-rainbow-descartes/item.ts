/* 虹(主虹と副虹) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "primary-rainbow-descartes",
  cat: "shader-weather",
  kind: "shader",
  order: 270,
  title: "虹(主虹と副虹)",
  aka: ["Primary Rainbow"],
  summary: "水滴に入った光は内部で一度反射して出る際、特定の角度に集中するため虹の円弧になる。雨上がりの空に外が赤・内が紫の主虹と薄い副虹がかかる様子と、色が散らばる場合を比べる。",
  loop: 5,
  uses: ["film", "game"],
  impressions: ["bold", "tense"],
  compare: { off: "色が散らばって弧にならない", on: "主虹の弧(外が赤・内が紫)" },
  values: ["loop 5s", "主虹の半径角 42°", "副虹 51°・色順が逆", "雨粒 420"],
};
export default meta;
