/* 半透明レイヤーの分解(深度ピーリング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "depth-peeling-layers",
  cat: "shader-sf",
  kind: "shader",
  order: 40,
  title: "半透明レイヤーの分解(深度ピーリング)",
  aka: ["Depth Peeling", "分解図の層"],
  summary: "重なった半透明面は、層ごとに分けて描く深度ピーリングで前後関係を正しく扱える。デモは風景を描いたガラス板 5 枚を引き離し、各層の絵柄と前後順を見せる。",
  loop: 8,
  uses: ["diagram", "ui", "product"],
  impressions: ["explanatory", "calm"],
  compare: { off: "重ねたまま・色が混ざる", on: "層を引き離して前後を読む" },
  values: ["loop 8s", "層 5 枚", "間隔 0.07 → 0.62 m"],
  related: ["parallax-layers"]
};
export default meta;
