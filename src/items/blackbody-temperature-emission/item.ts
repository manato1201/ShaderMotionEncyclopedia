/* 黒体放射の温度色 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "blackbody-temperature-emission",
  cat: "volumetrics",
  kind: "shader",
  order: 2180,
  title: "黒体放射の温度色",
  aka: ["Blackbody Emission"],
  summary: "黒体放射は温度だけで放射スペクトルが決まるため、温度場を色へ変換すれば炎の芯の白さから冷めた赤まで一貫して表せる。デモでは温度の分布がそのまま色の分布になる様子として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "色を手付けで塗り分ける", on: "温度から色と強さが決まる" },
  values: ["loop 4s", "count 67 · freq 7", "cycles 1 / loop · amp 0.27", "#123a5c → #2e86ab → #a8dadc"],
};
export default meta;
