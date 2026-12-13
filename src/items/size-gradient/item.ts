/* 大きさの勾配(遠いほど小さく見える) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "size-gradient",
  cat: "depth",
  kind: "motion",
  order: 110,
  title: "大きさの勾配(遠いほど小さく見える)",
  aka: ["Size Gradient", "相対的大きさ", "大きさの手がかり"],
  summary:
    "同じ大きさの箱を奥へ等間隔に並べると、遠い箱ほど画面では小さく見える。この縮み方そのものが奥行きの手がかりになることを、実寸を距離に比例させて画面上の大きさをそろえた状態と比べて確かめる。",
  loop: 6,
  uses: ["diagram", "film", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "同じ大きさ", on: "遠いほど小さく" },
  values: [
    "箱 6個 · 間隔 1.9",
    "実寸 1.0(on)",
    "off 実寸 = 1.0 × 距離 / 基準距離",
    "基準 3個目(距離 約8.47)",
    "見かけ比 奥/手前 on 約0.36 · off 1.00",
    "FOV 42° · カメラ横揺れ ±0.35",
  ],
  related: ["aerial-perspective", "parallax-layers", "dolly-zoom"],
};
export default meta;
