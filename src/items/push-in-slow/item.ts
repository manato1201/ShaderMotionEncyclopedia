/* ゆっくり寄る(プッシュイン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "push-in-slow",
  cat: "motion-camera",
  kind: "motion",
  order: 260,
  title: "ゆっくり寄る(プッシュイン)",
  aka: ["Push In", "スロードリーイン"],
  summary: "画角を変えずにカメラそのものを被写体へゆっくり近づける。手前の柱と奥の柱のずれ(視差)が生まれるので、ズームで寄る場合と違って空間の奥行きが感じられる。",
  loop: 8,
  uses: ["film", "game"],
  impressions: ["tense", "immersive"],
  compare: { off: "ズームで寄る(距離は固定)", on: "プッシュイン(カメラが寄る)" },
  values: ["距離 6.0 → 2.3", "FOV 38° 一定", "off FOV 38° → 15°", "寄る 3.0s · 戻る 3.0s"],
  related: ["pull-back-reveal", "dolly-zoom", "spiral-in-shot", "telephoto-compression"]
};
export default meta;
