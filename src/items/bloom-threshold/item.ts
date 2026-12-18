/* ブルーム(明るい所のにじみ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bloom-threshold",
  cat: "shader-post",
  kind: "shader",
  order: 40,
  title: "ブルーム(明るい所のにじみ)",
  aka: ["Bloom", "グロー"],
  summary: "明るさがしきい値を超えた所だけを抜き出し、ぼかして元の絵へ足す。夜の街では暗い建物はそのままに、窓と看板の光のまわりだけがにじんで見える。",
  loop: 6,
  uses: ["game", "film", "product"],
  impressions: ["dreamy", "immersive"],
  compare: { off: "なし(光は点のまま)", on: "窓と看板の光がにじむ" },
  values: ["loop 6s", "しきい値 0.60", "ぼかし半径 0.016 UV", "強さ 1.15"],
  related: ["vignette", "pixelate-mosaic"]
};
export default meta;
