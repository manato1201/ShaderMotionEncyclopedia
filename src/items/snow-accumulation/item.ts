/* 積雪 — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "snow-accumulation",
  cat: "shader-weather",
  kind: "shader",
  order: 350,
  title: "積雪",
  aka: ["Snow Accumulation", "雪の積もり", "着雪"],
  summary:
    "上を向いた面ほど雪が積もる、という法線の向きの判定に、ノイズで崩した境界と厚みの押し出しを重ねる。屋根・岩・松の枝の上に白い層が少しずつ厚くなり、降雪と合わせて冬の景色になる。",
  loop: 8,
  uses: ["game", "film"],
  impressions: ["calm", "soft"],
  compare: { off: "雪のない屋根と岩", on: "上向きの面に厚く積もる雪" },
  values: [
    "loop 8s",
    "積雪量 amount 0→1→0",
    "上向き判定 smoothstep(0.35,0.75,N.y)",
    "厚み 最大 0.09",
    "深さ換算 0→14cm",
  ],
};
export default meta;
