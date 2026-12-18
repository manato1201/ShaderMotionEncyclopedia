/* ハーフランバート — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  "id": "half-lambert",
  "cat": "shader-light",
  "kind": "shader",
  "order": 290,
  "title": "ハーフランバート",
  "aka": [
    "Half Lambert",
    "回り込む光"
  ],
  "summary": "拡散の明るさを N·L のまま使わず、0.5 倍して 0.5 を足し、2 乗してから使う。光が当たらない側も真っ黒に落ちず、明暗の境目がやわらかく回り込んで見える。",
  "loop": 6,
  "uses": [
    "game",
    "film"
  ],
  "impressions": [
    "soft",
    "explanatory"
  ],
  "compare": {
    "off": "N·L のまま",
    "on": "(N·L×0.5+0.5)²"
  },
  "values": [
    "wrap 0.5 · offset 0.5",
    "指数 2",
    "境目(N·L=0)で 0.25",
    "回転 6s で 1 周"
  ],
  "related": [
    "wrap-lighting",
    "blinn-phong-specular",
    "hemisphere-ambient"
  ]
};
export default meta;
