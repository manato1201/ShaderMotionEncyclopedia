/* アルファシェイプ(凹んだ外形) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "alpha-shape-concave-hull",
  cat: "geometryproc",
  kind: "shader",
  order: 2230,
  title: "アルファシェイプ(凹んだ外形)",
  aka: ["Alpha Shape"],
  summary: "半径を決めた球が内部に他の点を含まずに接する辺や面だけを残し、球が入り込める凹みを保って外形を抽出する。デモでは半径を小さくするほど外形が点群の凹みへ食い込んでいく様子として見せる。",
  loop: 6,
  uses: ["game", "film"],
  impressions: ["bold", "tense"],
  compare: { off: "凸に包んだ外形", on: "凹みを残した外形" },
  values: ["loop 6s", "count 90 · freq 11", "cycles 3 / loop · amp 0.48", "#00bbf9 → #00f5d4 → #f15bb5"],
};
export default meta;
