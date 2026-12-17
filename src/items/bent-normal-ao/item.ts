/* ベントノーマル(遮蔽を避けた方向) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "bent-normal-ao",
  cat: "lighting",
  kind: "shader",
  order: 2520,
  title: "ベントノーマル(遮蔽を避けた方向)",
  aka: ["Bent Normal Ambient Occlusion"],
  summary: "隅では法線方向より開いた側から光が来るため、遮蔽を避けた平均方向で環境マップを引くと色味まで合う。デモでは矢印が遮蔽物を避けて傾く様子として見せる。",
  loop: 6,
  uses: ["product", "film"],
  impressions: ["dreamy", "soft"],
  compare: { off: "法線方向だけの環境光", on: "開いた方向へ曲がる参照" },
  values: ["loop 6s", "count 90 · freq 15", "cycles 3 / loop · amp 0.52", "#e76f51 → #2a9d8f → #f4f1de"],
};
export default meta;
