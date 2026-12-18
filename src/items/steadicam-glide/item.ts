/* ステディカムの滑走(揺れを消して歩く) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "steadicam-glide",
  cat: "motion-camera",
  kind: "motion",
  order: 340,
  title: "ステディカムの滑走(揺れを消して歩く)",
  aka: ["Steadicam Glide", "安定化した移動撮影"],
  summary: "カメラを被写体のまわりに一定の高さ・一定の速さで滑らせる。歩行の上下動や傾きを取り除くので、水平線は止まったまま景色だけが流れる。移動しながら撮る場面の基本形。",
  loop: 10,
  uses: ["film", "game"],
  impressions: ["immersive", "calm"],
  compare: { off: "歩行の上下動が残る", on: "ステディカム(高さ一定)" },
  values: ["半径 3.6 · 高さ 1.55 一定", "周回 10s · 速さ 2.26 m/s", "off 上下 ±70mm · 1Hz", "FOV 38°"],
  related: ["handheld-shake", "gimbal-orbit-tilt", "pov-shot", "dolly-zoom"]
};
export default meta;
