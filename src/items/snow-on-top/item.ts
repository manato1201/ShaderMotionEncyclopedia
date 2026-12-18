/* 上向きの面に積もる雪 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "snow-on-top",
  cat: "shader-weather",
  kind: "shader",
  order: 360,
  title: "上向きの面に積もる雪",
  aka: ["Snow On Top", "積雪", "雪の境目"],
  summary: "雪は上を向いた面にだけ積もり、急な斜面では滑り落ちる。法線の上向き成分にしきい値を置くと、形に沿った雪の境目がそのまま出る。",
  loop: 6,
  uses: ["game", "film", "diagram"],
  impressions: ["calm", "soft"],
  compare: { off: "雪なし", on: "法線が上向きの所だけ白い" },
  values: ["しきい値 N.y 0.55", "境目 ±0.18", "ノイズの揺れ ±0.08", "loop 6s"],
  related: ["wet-surface", "triplanar-mapping", "fabric-sheen"]
};
export default meta;
