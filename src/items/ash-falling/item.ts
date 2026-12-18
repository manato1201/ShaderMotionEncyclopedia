/* 降る灰 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "ash-falling",
  cat: "shader-vfx",
  kind: "shader",
  order: 10,
  title: "降る灰",
  aka: ["Falling Ash", "灰", "火山灰"],
  summary:
    "焼け跡の上を、灰の薄片がゆっくり舞い落ちる。落下は遅く、横揺れと回転が大きいのが雪や雨との違いで、地面の残り火の明滅と合わせると災害の後の静けさになる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["calm", "tense"],
  compare: { off: "灰の降らない焼け跡だけ", on: "ゆっくり舞い落ちる灰の薄片" },
  values: [
    "loop 8s",
    "灰 220 枚",
    "落下 0.43–0.85 m/s",
    "横揺れ 振幅 0.18 m",
    "残り火 26 個 · 明滅周期 2s",
  ],
  related: ["smoke-rise", "particle-sparks"],
};
export default meta;
