/* 市松模様(格子の偶奇) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "checker-pattern",
  cat: "shader-procedural",
  kind: "shader",
  order: 60,
  title: "市松模様(格子の偶奇)",
  aka: ["Checkerboard", "チェッカーパターン"],
  summary: "座標を格子に切り、マスの番号の合計が偶数か奇数かで色を分ける。UV や座標のゆがみを確かめる物差しとしても定番の模様。",
  loop: 8,
  uses: ["diagram", "game", "ui"],
  impressions: ["explanatory", "brisk"],
  compare: { off: "縦縞だけ", on: "市松(偶奇で分ける)" },
  values: ["scale 3.0", "偶奇 floor の合計", "境目を差し色", "8s ループ"],
  related: ["brick-pattern", "grid-lines-pattern", "stripes-pattern"]
};
export default meta;
