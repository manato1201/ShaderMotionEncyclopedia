/* レシオトラッキング透過率推定 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ratio-tracking-transmittance-estimator",
  cat: "volumetrics",
  kind: "shader",
  order: 2250,
  title: "レシオトラッキング透過率推定",
  aka: ["Ratio Tracking"],
  summary: "レシオトラッキングは衝突候補ごとに重みへ係数を掛けていくことで、指数積分である透過率をモンテカルロ推定する。デモでは光線の重みが候補ごとに少しずつ減る様子として見せる。",
  loop: 6,
  uses: ["game", "diagram"],
  impressions: ["immersive", "calm"],
  compare: { off: "透過率の積分が直接解けない", on: "重みの積で透過率を推定する" },
  values: ["loop 6s", "count 27 · freq 14", "cycles 4 / loop · amp 0.18", "#5f0f40 → #fb8b24 → #ffe8d6"],
};
export default meta;
