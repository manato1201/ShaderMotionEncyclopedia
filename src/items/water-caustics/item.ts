/* 水底の光の網(コースティクス) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "water-caustics",
  cat: "shader-weather",
  kind: "shader",
  order: 400,
  title: "水底の光の網(コースティクス)",
  aka: ["Caustics", "コースティクス"],
  summary: "重ねたノイズの勾配が小さい所に光が集まる、という近似で水底の明るい網目を出す。屈折を解かなくても、水面の揺れが底に映る感じが出る。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "一様な明るさ", on: "波で屈折した光の網" },
  values: ["scale 11", "gain 0.32", "ノイズ 2 層を逆向きに流す"],
  related: ["fire-flicker"]
};
export default meta;
