/* 真上から見る(トップダウン) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "top-down-shot",
  cat: "motion-camera",
  kind: "motion",
  order: 360,
  title: "真上から見る(トップダウン)",
  aka: ["Top Down", "俯瞰・真俯瞰"],
  summary: "カメラを被写体の真上に置き、床の配置そのものを絵にする。人の頭と肩だけが見え、物の並びや距離が図面のように読める。配置を見せたい場面で使う。",
  loop: 8,
  uses: ["film", "diagram", "game"],
  impressions: ["explanatory", "calm"],
  compare: { off: "目の高さから見る", on: "真上から見る" },
  values: ["高さ 7.5 → 5.6", "真上からのずれ z 0.7", "横へ -1.2 → 1.2 移動", "FOV 42°"],
  related: ["high-angle-overview", "low-angle-hero", "pedestal-up-down", "gimbal-orbit-tilt"]
};
export default meta;
