/* ピント送り — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "rack-focus",
  cat: "motion-camera",
  kind: "motion",
  order: 280,
  title: "ピント送り(手前から奥へ)",
  aka: ["Rack Focus", "Focus Pull", "フォーカス送り", "被写界深度"],
  summary: "カメラは動かさず、焦点の距離だけを手前の物から奥の物へ移す。ボケの大きさは 1/距離 の差に比例するので、ピントが移るにつれて手前がにじみ、奥がくっきりして、見てほしい物へ視線が運ばれる。",
  loop: 8,
  uses: ["film", "product", "game"],
  impressions: ["calm", "immersive"],
  compare: { off: "全部にピント", on: "手前から奥へピントを移す" },
  values: [
    "ボケ c = blur · |1/zf − 1/z|",
    "blur 32px·m · 上限 12px(高さ 800px)",
    "焦点 2.57 ↔ 7.35",
    "送る 1.5s · smoothstep",
    "48 点の円形の平均",
  ],
  related: ["dolly-zoom", "crane-reveal", "handheld-shake"]
};
export default meta;
