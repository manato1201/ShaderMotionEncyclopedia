/* 多重散乱エネルギーの近似 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "multiple-scattering-energy-approximation",
  cat: "volumetrics",
  kind: "shader",
  order: 2080,
  title: "多重散乱エネルギーの近似",
  aka: ["Multiple Scattering Approximation"],
  summary: "雲のような媒質では光が何度も散って内部へ回り込むため、単一散乱だけでは影側が暗くなり過ぎる。デモでは影側が柔らかく持ち上がる塊として見せる。",
  loop: 4,
  uses: ["game", "film"],
  impressions: ["explanatory", "calm"],
  compare: { off: "単一散乱だけで影側が真っ暗", on: "多重散乱の近似で影側が持ち上がる" },
  values: ["loop 4s", "count 86 · freq 5", "cycles 3 / loop · amp 0.225", "#123a5c → #2e86ab → #a8dadc"],
};
export default meta;
