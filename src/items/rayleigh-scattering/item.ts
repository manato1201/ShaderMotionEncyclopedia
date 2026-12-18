/* 青空と夕日（レイリー散乱） — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rayleigh-scattering",
  cat: "shader-weather",
  kind: "shader",
  order: 300,
  title: "青空と夕日（レイリー散乱）",
  aka: ["Rayleigh Scattering"],
  summary: "空気分子は波長の短い青を強く散らすため昼の空は青く、長い大気を通る夕日は青を失って赤くなる。太陽の高さで空と雲と遠景のかすみの色が移り変わる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "太陽が沈んでも空の色が変わらない", on: "青空から夕焼けへ色が移る" },
  values: ["太陽の仰角 +44° → -8°", "視線 56 歩 · 光 6 歩", "散乱は波長の 4 乗に反比例", "1 ループで昼→夕→昼"],
};
export default meta;
