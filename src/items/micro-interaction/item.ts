/* マイクロインタラクション — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "micro-interaction",
  cat: "motion-ui",
  kind: "motion",
  order: 230,
  title: "マイクロインタラクション",
  aka: ["Micro-interaction", "いいねボタン", "タップの反応"],
  summary:
    "ボタンを押した瞬間の小さな反応の集まり。ハートが跳ねて色が付き、粒子が弾け、波紋が広がり、数が増える。一つ一つは小さいが、操作が受け付けられたことが体で分かるようになる。",
  loop: 4,
  uses: ["ui", "game"],
  impressions: ["brisk", "soft"],
  compare: { off: "色だけが瞬間に切り替わるボタン", on: "跳ねて弾けて数が増えるいいねボタン" },
  values: [
    "loop 4s",
    "タップ 2 回(いいね→取り消し)",
    "跳ね 最大約1.29倍 · ばね減衰",
    "粒子 18 個 · 波紋 0.6s",
    "数 128 → 129 → 128",
  ],
  related: ["scale-pop-in"],
};
export default meta;
