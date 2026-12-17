/* 往復ループ(位相を折り返す) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ping-pong-palindrome-loop",
  cat: "interpolation",
  kind: "motion",
  order: 2340,
  title: "往復ループ(位相を折り返す)",
  aka: ["Ping-Pong Loop"],
  summary: "素材の頭と尾を直接つながず折り返すことで、合わない両端でも継ぎ目の跳びを避けられる。デモでは組み上がっては戻る往復として、端で向きを変える要素の並びを見せる。",
  loop: 10,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "頭と尾で跳ぶループ", on: "端で折り返す往復" },
  values: ["loop 10s", "count 44 · freq 15", "cycles 1 / loop · amp 0.38", "#3a86ff → #8338ec → #ffbe0b"],
};
export default meta;
