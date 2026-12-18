/* 発光マスク(光る配線だけを光らせる) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "emissive-mask",
  cat: "shader-surface",
  kind: "shader",
  order: 110,
  title: "発光マスク(光る配線だけを光らせる)",
  aka: ["Emissive Mask", "Glow Mask", "発光パターン"],
  summary: "発光色にマスクを掛け、配線や文字のような細い部分だけを光らせる。素材全体は暗いままなので、光る線が浮かび上がって読み取れる。",
  loop: 8,
  uses: ["game", "ui", "product"],
  impressions: ["bold", "immersive"],
  compare: { off: "板全体を弱く光らせる", on: "配線のマスクだけ光らせる" },
  values: ["emissive strength 2.4", "線の幅 0.035", "格子 6×4 + 交点の丸"],
  related: ["albedo-tint-mask", "hologram-scan", "metalness-roughness-map"]
};
export default meta;
