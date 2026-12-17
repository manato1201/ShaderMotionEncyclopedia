/* 影テクセルのスナップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "shadow-texel-snapping",
  cat: "lighting",
  kind: "shader",
  order: 2390,
  title: "影テクセルのスナップ",
  aka: ["Shadow Texel Snapping"],
  summary: "影地図の格子に合わせて投影範囲を量子化すると、カメラが動いても影の縁が格子に張り付いて泳がない。デモでは格子に吸着して止まる影の縁として見せる。",
  loop: 10,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "動くたび泳ぐ影の縁", on: "格子に吸着して安定する縁" },
  values: ["loop 10s", "count 79 · freq 6", "cycles 2 / loop · amp 0.41", "#90caf9 → #1b263b → #f1fa8c"],
};
export default meta;
