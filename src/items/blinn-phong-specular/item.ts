/* 鏡面反射(Phong と Blinn-Phong) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  "id": "blinn-phong-specular",
  "cat": "shader-light",
  "kind": "shader",
  "order": 90,
  "title": "鏡面反射(Phong と Blinn-Phong)",
  "aka": [
    "Blinn-Phong",
    "スペキュラ",
    "ハイライト"
  ],
  "summary": "光の向きと視線の向きの中間にあるハーフベクトルと法線の内積を、光沢の指数で累乗して鏡面の明るさにする。指数を大きくするほどハイライトは小さく鋭くなる。",
  "loop": 6,
  "uses": [
    "game",
    "product",
    "film"
  ],
  "impressions": [
    "explanatory",
    "brisk"
  ],
  "compare": {
    "off": "拡散だけ",
    "on": "ハーフベクトルの鏡面を足す"
  },
  "values": [
    "shininess 64",
    "spec 強さ 0.55",
    "回転 6s で 1 周"
  ],
  "related": [
    "half-lambert",
    "fresnel-rim",
    "aniso-highlight"
  ]
};
export default meta;
