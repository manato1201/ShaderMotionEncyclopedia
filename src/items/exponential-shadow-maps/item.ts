/* 指数シャドウマップ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "exponential-shadow-maps",
  cat: "lighting",
  kind: "shader",
  order: 2330,
  title: "指数シャドウマップ",
  aka: ["Exponential Shadow Maps"],
  summary: "expで変換した深度は線形フィルタと相性がよく、ぼかした影地図から遮蔽度を近似できる。デモでは深度の段が指数で持ち上がり影の濃さに変わる様子として見せる。",
  loop: 8,
  uses: ["diagram", "game"],
  impressions: ["explanatory", "tense"],
  compare: { off: "ぼかすと壊れる比較", on: "指数化してぼかせる影" },
  values: ["loop 8s", "count 37 · freq 4", "cycles 4 / loop · amp 0.39", "#a7c957 → #386641 → #f2e8cf"],
};
export default meta;
