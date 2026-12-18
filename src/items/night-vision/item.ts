/* 暗視(ナイトビジョン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "night-vision",
  cat: "shader-post",
  kind: "shader",
  order: 1260,
  title: "暗視(ナイトビジョン)",
  aka: ["Night Vision", "暗視ゴーグル", "緑の増幅管"],
  summary: "暗い絵の明るさを大きく増幅して緑一色にし、管の円形の視野・周辺の暗さ・粒のノイズ・明るい所のにじみを足す。増幅するので、暗部は浮かぶが明るい窓は白く飛ぶ。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["tense", "immersive"],
  compare: { off: "暗い夜の街のまま", on: "緑に増幅した暗視" },
  values: ["増幅 gain 2.6", "視野は円形 r 0.94〜1.0 で消える", "ノイズ ±0.06 / コマ", "にじみはぼけた絵から"],
  related: ["crt-effect", "vignette", "sepia-tone"],
};
export default meta;
