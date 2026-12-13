/* カジヤ・ケイの髪のハイライト — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kajiya-kay-hair",
  cat: "lighting",
  kind: "shader",
  order: 1050,
  title: "カジヤ・ケイの髪のハイライト",
  aka: ["Kajiya-Kay", "髪の帯状ハイライト", "ヘアシェーディング"],
  summary: "髪の束を 1 本の接線で代表し、接線とハーフベクトルの直交度で帯状のハイライトを作る。主光沢と副光沢で帯を 2 本に分け、接線を少しずらすと髪らしい色の帯になる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["soft", "immersive"],
  compare: { off: "法線の丸いハイライト", on: "接線の帯(2 ローブ)" },
  values: ["shininess 90 · 副ローブ 90×0.35=31.5", "接線のずらし ±0.12", "束 72 本", "揺れ ±14° / 8s"],
  related: ["aniso-highlight", "ggx-specular", "phong-specular"],
};
export default meta;
