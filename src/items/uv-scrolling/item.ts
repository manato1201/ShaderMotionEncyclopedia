/* UVスクロール — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "uv-scrolling",
  cat: "shader-procedural",
  kind: "shader",
  order: 670,
  title: "UVスクロール",
  aka: ["UV Scrolling", "UVスクロール", "テクスチャスクロール"],
  summary: "テクスチャ座標(UV)に時間を足して模様を流す、最も単純で強力な動きの作り方。滝や川の流れ、コンベア、エネルギーの帯、空の雲まで、模様を繰り返して流すだけで動きになる。継ぎ目なく繰り返す模様を用意するのが要になる。",
  loop: 4,
  uses: ["game", "film", "ui"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "模様が止まっている", on: "模様が流れて動きになる" },
  values: ["loop 4s", "流れ 4s で 2 タイル", "模様 山形+縞の繰り返し", "滝の面と帯の両方に適用", "継ぎ目なし(fract)"],
  related: ["checker-pattern", "water-ripple-rings", "trail-ribbon"]
};
export default meta;
