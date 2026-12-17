/* 煙の密度場と温度場の分離 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "smoke-density-temperature-fields",
  cat: "volumetrics",
  kind: "shader",
  order: 2170,
  title: "煙の密度場と温度場の分離",
  aka: ["Smoke Density and Temperature Fields"],
  summary: "煙のシミュレーションでは描画用の密度と、浮力や色を決める温度を別場として持ち、どちらも速度場で運ぶ。デモでは熱い芯と冷えた外側の広がりの違いとして見せる。",
  loop: 10,
  uses: ["diagram", "ui"],
  impressions: ["dreamy", "soft"],
  compare: { off: "一つの場では熱と濃さが混ざる", on: "場を分けて熱の分布を保つ" },
  values: ["loop 10s", "count 60 · freq 4", "cycles 4 / loop · amp 0.225", "#22223b → #9a8c98 → #f2e9e4"],
};
export default meta;
