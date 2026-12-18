/* 絵画調フィルタ(桑原) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kuwahara-painterly-filter",
  cat: "shader-post",
  kind: "shader",
  order: 270,
  title: "絵画調フィルタ(桑原)",
  aka: ["Kuwahara Filter"],
  summary: "周りを 8 方向の扇に分け、いちばん色のそろった扇の平均を選ぶと、面の内側が平らになりながら境目が残って絵画のようになる。デモは描き込んだ風景画に一般化桑原フィルタを実際に掛ける。",
  loop: 4,
  uses: ["film", "game"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "細部まで描き込んだ風景", on: "平らな色面と残る輪郭(油絵調)" },
  values: ["loop 4s", "扇 8 方向", "半径 6 サンプル", "分散の小さい扇を重く"],
};
export default meta;
