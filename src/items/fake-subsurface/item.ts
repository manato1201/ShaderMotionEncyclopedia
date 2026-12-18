/* 疑似の透過光(薄い部分が光る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  "id": "fake-subsurface",
  "cat": "shader-light",
  "kind": "shader",
  "order": 240,
  "title": "疑似の透過光(薄い部分が光る)",
  "aka": [
    "Fake Subsurface",
    "透過光",
    "サブサーフェス"
  ],
  "summary": "光源の反対側へ抜けてくる光を、視線と光の向きの関係から近似して足す。耳や葉やろうそくのように、薄い部分が透けて光る質感を安く出せる。",
  "loop": 6,
  "uses": [
    "game",
    "film",
    "product"
  ],
  "impressions": [
    "soft",
    "dreamy"
  ],
  "compare": {
    "off": "不透明な拡散",
    "on": "光源の反対側へ抜ける光を足す"
  },
  "values": [
    "透過の指数 4",
    "透過の強さ 1.2",
    "法線のずらし 0.35",
    "揺れ 6s で 1 周"
  ],
  "related": [
    "half-lambert",
    "hemisphere-ambient",
    "fresnel-rim"
  ]
};
export default meta;
