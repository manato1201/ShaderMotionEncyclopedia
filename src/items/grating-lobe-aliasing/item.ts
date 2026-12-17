/* グレーティングローブ(空間エイリアシング) — 一覧・検索・カードに出す項目(最初に読み込む。短く保つ) */
import type { ItemMeta } from "../../data/types";

const meta: ItemMeta = {
  id: "grating-lobe-aliasing",
  cat: "array",
  kind: "motion",
  order: 2230,
  title: "グレーティングローブ(空間エイリアシング)",
  aka: ["Grating Lobes"],
  summary: "間隔を広げていくと、走査方向に応じた境目から本命の山のほかに偽の山が現れて方向が曖昧になる。デモでは間隔の変化で山の数が増える様子として見せる。",
  loop: 8,
  uses: ["film", "diagram"],
  impressions: ["brisk", "explanatory"],
  compare: { off: "山が一つだけ現れる", on: "偽の山が増える" },
  values: ["loop 8s", "count 56 · freq 7", "cycles 3 / loop · amp 0.3", "#3a0ca3 → #7209b7 → #4cc9f0"],
};
export default meta;
