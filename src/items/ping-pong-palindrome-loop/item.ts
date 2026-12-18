/* 折り返す往復ループ(ピンポン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ping-pong-palindrome-loop",
  cat: "motion-basic",
  kind: "motion",
  order: 180,
  title: "折り返す往復ループ(ピンポン)",
  aka: ["Ping-Pong Loop"],
  summary: "素材の頭と尾を直接つながず折り返すことで、合わない両端でも継ぎ目の跳びを避けられる。往路と復路で同じ並びを辿るのが特徴。",
  loop: 10,
  uses: ["product", "diagram"],
  impressions: ["explanatory", "immersive"],
  compare: { off: "頂上で麓へ跳ぶ", on: "端で折り返して戻る" },
  values: ["loop 10s", "2往復/loop", "玉の高さ表示"],
};
export default meta;
