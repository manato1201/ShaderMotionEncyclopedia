/* 雲の影側が真っ暗にならない多重散乱 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "multiple-scattering-energy-approximation",
  cat: "shader-weather",
  kind: "shader",
  order: 190,
  title: "雲の影側が真っ暗にならない多重散乱",
  aka: ["Multiple Scattering Approximation"],
  summary: "雲のような媒質では光が何度も散って内部へ回り込むため、厚い部分も影側も柔らかく明るい。単一散乱だけでは影側が暗くなり過ぎるので、散乱次数のオクターブ近似で回り込みを足す。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "単一散乱だけで影側が真っ暗", on: "回り込みで影側が柔らかく明るい" },
  values: ["loop 4s", "視線 56 歩 · 光 6 歩", "散乱 3 オクターブ"],
};
export default meta;
