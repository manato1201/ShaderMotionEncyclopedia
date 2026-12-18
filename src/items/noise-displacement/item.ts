/* ノイズ変位 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "noise-displacement",
  cat: "shader-procedural",
  kind: "shader",
  order: 320,
  title: "ノイズ変位",
  aka: ["Noise Displacement", "ディスプレイスメント", "凹凸"],
  summary: "球の頂点を、位置で決まる波の重ね合わせの分だけ法線方向へ押し出し、岩のような凹凸を作る。位相を時間で進めると凹凸が表面を流れ、溶けるような有機的な動きになる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["dreamy", "bold"],
  compare: { off: "凹凸なしの球", on: "波の重ね合わせで凹凸が流れる" },
  values: ["変位 = n · 0.16(n は波 4 本の和)", "位相は 8s で 1 周", "球 半径 0.85 · 72 × 52 分割", "変位の最大 約 0.21"],
  related: ["jelly-wobble", "breathing-scale", "vertex-wave-flag"]
};
export default meta;
