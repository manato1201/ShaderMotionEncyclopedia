/* 霞の層を重ねて奥行きを作る — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "atmospheric-haze-layers",
  cat: "depth",
  kind: "motion",
  order: 1110,
  title: "霞の層を重ねて奥行きを作る",
  aka: ["Haze Layers", "大気の層"],
  summary: "半透明の霞の面を奥行き方向に何枚も重ねると、奥の物ほど霞を多く通って淡くなる。連続した霧と違い、層の枚数がそのまま距離の段階になる。",
  loop: 8,
  uses: ["film", "game", "ui"],
  impressions: ["dreamy", "calm"],
  compare: { off: "霞の層なし", on: "霞の層を 5 枚重ねる" },
  values: ["層 5 枚 · 間隔 2.5", "1 枚の不透明度 α 0.16", "最奥の透過率 42%", "柱の列 z 0 → −12.5"],
  related: ["aerial-perspective", "depth-darkening", "depth-peeling-layers"],
};
export default meta;
