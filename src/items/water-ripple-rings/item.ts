/* 水面の波紋(広がって消える輪) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "water-ripple-rings",
  cat: "shader-weather",
  kind: "shader",
  order: 410,
  title: "水面の波紋(広がって消える輪)",
  aka: ["Water Ripple Rings", "波紋", "同心円の輪"],
  summary: "水面に落ちたしずくは、中心から広がって薄くなる輪の波を作る。距離と時間から輪の位置を決め、広がるほど弱める式を重ねると、複数の波紋が干渉する水面になる。",
  loop: 6,
  uses: ["game", "film", "ui"],
  impressions: ["calm", "soft"],
  compare: { off: "平らな水面", on: "広がる波紋の輪" },
  values: ["波紋 3 か所 · 周期 3s(6s で 2 周)", "輪の速さ 0.5 m/s · 幅 0.045m", "高さ 0.02m · 水盤 半径 1.75m", "差し色 teal #3fd8c7"],
  related: ["flow-map", "particle-rain", "waterfall-sheet", "particle-bubbles"]
};
export default meta;
