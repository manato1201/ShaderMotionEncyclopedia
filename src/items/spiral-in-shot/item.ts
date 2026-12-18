/* 螺旋に寄る(スパイラルイン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "spiral-in-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 330,
  title: "螺旋に寄る(スパイラルイン)",
  aka: ["Spiral In", "回り込みながら寄る"],
  summary: "被写体のまわりを回り込みながら、同時に距離を縮めていく。背景が回転しながら迫るので、直線に寄る場合より立体感と勢いが出る。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["bold", "immersive"],
  compare: { off: "まっすぐ寄る", on: "螺旋に寄る(270° 回り込む)" },
  values: ["方位 -140° → 130°", "半径 6.0 → 2.5", "高さ 3.0 → 1.35", "FOV 40°"],
  related: ["push-in-slow", "gimbal-orbit-tilt", "steadicam-glide", "dolly-zoom"]
};
export default meta;
