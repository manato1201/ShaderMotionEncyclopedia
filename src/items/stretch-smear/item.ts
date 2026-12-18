/* 伸びの残像(スミア) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "stretch-smear",
  cat: "motion-special",
  kind: "motion",
  order: 190,
  title: "伸びの残像(スミア)",
  aka: ["Stretch Smear", "スミア", "伸ばし"],
  summary: "速く動く物体を進行方向へ引き伸ばし、後ろ側を細く絞ることで、残像のような勢いを一つの形で表す。縦と奥行きは体積を保つ倍率で縮め、後ろ側の絞りの分だけ体積は少し減る。",
  loop: 4,
  uses: ["film", "game", "ui"],
  impressions: ["brisk", "bold"],
  compare: { off: "伸びずに左右へ移動", on: "進行方向へ伸びて後ろが細る" },
  values: ["横 1 + 0.9a · 縦・奥行き 1/√(1 + 0.9a)", "後ろ側の絞り 最大 25%", "a は 4s で 0→1→0", "楕円体 長さ約 1.9"],
  related: ["squash-stretch", "jelly-wobble", "shear-deform"]
};
export default meta;
