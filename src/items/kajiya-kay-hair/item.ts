/* 髪の帯状ハイライト(カジヤ・ケイ) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "kajiya-kay-hair",
  cat: "shader-surface",
  kind: "shader",
  order: 180,
  title: "髪の帯状ハイライト(カジヤ・ケイ)",
  aka: ["Kajiya-Kay", "髪の帯状ハイライト", "ヘアシェーディング"],
  summary: "髪の束を接線で代表し、接線とハーフベクトルの直交度で帯状のハイライトを作る。主光沢と副光沢で帯が 2 本に分かれ、髪らしい艶になる。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["soft", "immersive"],
  compare: { off: "法線の丸いハイライト", on: "接線の帯:主ローブ+副ローブ" },
  values: ["loop 8s", "髪束 72 本", "shininess 90 · shift 0.12"],
  related: ["aniso-highlight", "ggx-specular", "phong-specular"]
};
export default meta;
