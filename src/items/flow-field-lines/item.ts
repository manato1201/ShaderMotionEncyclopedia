/* 流れの場の線(ベクトル場を短い線で描く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flow-field-lines",
  cat: "flow",
  kind: "shader",
  order: 1000,
  title: "流れの場の線(ベクトル場を短い線で描く)",
  aka: ["Flow Field Lines", "ベクトル場", "流線の可視化"],
  summary: "空間の各点で決まる向きを、短い線分の向きとして並べると、目に見えない流れの形が読めるようになる。線分を流れに沿って少しずつ進めては端で戻すと、場の形は保ったまま流れの速さだけが伝わる。",
  loop: 8,
  uses: ["diagram", "ui", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "まっすぐ平行な線", on: "場の向きに沿う線" },
  values: ["線分 900 本 · 長さ 0.16m", "うねり 0.35m · 周期 8s で横断", "y = y0 + 0.35 sin(1.4x + 2y0)", "差し色 teal #3fd8c7"],
  related: ["curl-particles", "flow-map", "magnetic-field-lines", "wind-streaks"],
};
export default meta;
