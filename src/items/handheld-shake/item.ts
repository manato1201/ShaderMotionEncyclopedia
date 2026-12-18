/* 手持ちの揺れ — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "handheld-shake",
  cat: "motion-camera",
  kind: "motion",
  order: 110,
  title: "手持ちの揺れ",
  aka: ["Handheld Camera", "カメラシェイク", "手ぶれ風"],
  summary: "止まったカメラの位置・向き・傾きに、ゆっくりしたノイズを数ミリ・1 度未満だけ足す。人が持っているような気配が出て、同じ構図でも記録映像のような生々しさや緊張が生まれる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["tense", "immersive"],
  compare: { off: "三脚(止まる)", on: "手持ち風の小さな揺れ" },
  values: ["fBm 1.5 / 3 / 6 Hz", "位置 ±18 / 14 / 10 mm", "YAW ±0.5° · PITCH ±0.4° · ROLL ±0.8°", "呼吸 ±6 mm · 4s", "シード 7 · 8s で一周"],
  related: ["dolly-zoom", "crane-reveal", "rack-focus"]
};
export default meta;
