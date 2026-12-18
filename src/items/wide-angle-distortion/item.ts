/* 広角の歪み(端が伸び、奥が遠ざかる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "wide-angle-distortion",
  cat: "motion-camera",
  kind: "motion",
  order: 390,
  title: "広角の歪み(端が伸び、奥が遠ざかる)",
  aka: ["Wide Angle Distortion", "広角レンズ"],
  summary: "広い画角で被写体に近づくと、手前の物が大きく、奥の物が急に小さくなり、画面の端の物は横へ引き伸ばされる。空間の広さと勢いを誇張する撮り方。",
  loop: 8,
  uses: ["film", "game", "product"],
  impressions: ["bold", "immersive"],
  compare: { off: "標準レンズ(FOV 40°)", on: "広角(FOV 96°・近づく)" },
  values: ["FOV 55° → 96°", "前後 z 3.4 → 1.9", "off FOV 40° · z 5.2 → 4.4", "端の柱が横に伸びる"],
  related: ["fisheye-lens", "telephoto-compression", "low-angle-hero", "dolly-zoom"]
};
export default meta;
