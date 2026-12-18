/* 風の流れ（岩を回り込む風と草のなびき） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "flow-field-lines",
  cat: "shader-weather",
  kind: "shader",
  order: 100,
  title: "風の流れ（岩を回り込む風と草のなびき）",
  aka: ["Flow Field Lines", "ベクトル場", "流線の可視化"],
  summary: "風は岩に当たると回り込み、後ろで渦を作る。流れの向きに沿って粒子と草をなびかせると、目に見えない風の形が読めるようになる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "風が岩をすり抜けて直進", on: "岩を回り込み後ろで渦を巻く" },
  values: ["風の粒子 240 個", "岩の半径 0.85m", "風速 約1.1〜1.5m/s"],
  related: ["curl-particles", "flow-map", "magnetic-field-lines", "wind-streaks"]
};
export default meta;
