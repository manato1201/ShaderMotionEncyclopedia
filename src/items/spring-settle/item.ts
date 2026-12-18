/* ばねで止まる(行き過ぎて戻る) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spring-settle",
  cat: "motion-basic",
  kind: "motion",
  order: 250,
  title: "ばねで止まる(行き過ぎて戻る)",
  aka: ["Spring", "減衰振動", "オーバーシュート", "Damped Spring"],
  summary: "止まる位置へ近づく動きを、減衰ばねの解析解で決める。少し行き過ぎてから揺れ戻って止まるので、物に重さと弾みが出る。式は時間だけで決まり、固有振動数と減衰比の 2 つで手触りを調整できる。",
  loop: 6,
  uses: ["ui", "game", "product"],
  impressions: ["brisk", "soft"],
  compare: { off: "イージングで止まる", on: "減衰ばねで行き過ぎて戻る" },
  values: [
    "ζ 0.32 · f 1.4Hz",
    "行き過ぎ exp(−πζ/√(1−ζ²)) ≈ 35%",
    "落差 2.0 · 回転 −90° → 0°",
    "off: outCubic 1.1s",
  ],
  related: ["squash-stretch", "bounce-decay", "follow-through"]
};
export default meta;
