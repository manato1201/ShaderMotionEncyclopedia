/* ジンバルの回り込みと俯き — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "gimbal-orbit-tilt",
  cat: "motion-camera",
  kind: "motion",
  order: 100,
  title: "ジンバルの回り込みと俯き",
  aka: ["Gimbal Orbit", "ジンバル撮影"],
  summary: "手持ちの揺れを消したまま被写体のまわりを回り込み、高さを変えて俯きを付ける。水平線は常に水平に保たれ、滑らかな弧と高さの変化だけが残る。",
  loop: 10,
  uses: ["film", "product"],
  impressions: ["immersive", "soft"],
  compare: { off: "手持ちのまま回り込む", on: "ジンバル(水平を保つ)" },
  values: ["方位 -75° → 75°", "半径 4.4 一定", "高さ 1.2 → 2.8", "水平線の傾き 0°"],
  related: ["steadicam-glide", "spiral-in-shot", "handheld-shake", "pedestal-up-down"]
};
export default meta;
