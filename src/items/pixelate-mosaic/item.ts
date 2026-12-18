/* モザイク(ピクセル化) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "pixelate-mosaic",
  cat: "shader-post",
  kind: "shader",
  order: 360,
  title: "モザイク(ピクセル化)",
  aka: ["Pixelate", "モザイク"],
  summary: "画面座標を粗い升目へ丸め、升目の中心の色をその升目全体に塗る。花瓶と果物の静物では形の輪郭は残るのに細部が消え、解像度を落としたような見え方になる。",
  loop: 6,
  uses: ["game", "ui", "film"],
  impressions: ["bold", "brisk"],
  compare: { off: "なし(細部が見える)", on: "静物が粗い升目になる" },
  values: ["loop 6s", "横 42〜70 升", "縦は横の 0.625 倍", "中心の色を読む"],
  related: ["vignette", "bloom-threshold"]
};
export default meta;
